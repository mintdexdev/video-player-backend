import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const registerUser = asyncHandler(async (req, res) => {

  // get users details from frontend
  // details validation 
  // user already exist check??: username, email
  // check for images, avatars 
  // upload to cloudinary, avatar check
  // create user object - create entry in database
  // check if user created
  // remove password and refresh token from response
  // return response

  // details from frontend
  const { fullName, email, username, password } = req.body

  // details validation
  if ([fullName, email, username, password].some((field) => field?.trim() === "")) {
    throw new ApiError(400, "All fields are required")
  }

  // user already exist check?
  const existingUser = User.findOne({
    $or: [{ username }, { email }]
  })

  if (existingUser)
    throw new ApiError(409, "username or email is taken")

  // check for images, avatars 
  // ! remove after check
  console.log(req.files)

  const avatarLocalPath = req.files?.avatar[0]?.path
  const coverImageLocalPath = req.files?.coverImage[0]?.path

  if (!avatarLocalPath) {
    throw new ApiError(409, "Avatar file is required")
  }

  // upload to cloudinary, avatar check
  const avatar = await uploadOnCloudinary(avatarLocalPath)
  const coverImage = await uploadOnCloudinary(coverImageLocalPath)

  if (!avatar) {
    throw new ApiError(409, "Avatar not uploaded to cloudinary is required")
  }

  // create user object - create entry in database
  const user = await User.create({
    fullName,
    avatar: avatar.url,
    coverImage: coverImage?.url || "",
    username: username.trim().toLowerCase(),
    email: email.trim(),
    password
  })

  const createdUser = User.findById(user._id).select("-password -refreshToken -watchHistory")

  if (!createdUser) {
    throw new ApiError(500, "error while creating the user")
  }

  res.status(201).json(
    new ApiResponse(201, createdUser, "User created success", true)
  )
})

export { registerUser }