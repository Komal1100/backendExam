import { User } from "../models/users.model.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import jwt from "jsonwebtoken"
const generateJwtToken = async (user_id) => {
    try {
        const user = await User.findById(user_id).populate('role')
        const accessToken = await jwt.sign(
            {
                _id: user._id,
                role : user.role.name,
            },
            process.env.ACCESS_TOKEN_SECRET,
            {
                expiresIn: process.env.ACCESS_TOKEN_EXPIRY
            }
        )
        console.log(accessToken)
        return accessToken
    } catch (error) {
        throw new ApiError(500, "There is error in generate refresh and access token")
    }
}
const login = asyncHandler(
    async (req, res) => {

        const { email, password } = req.body

        if (!email || !password) {
            throw new ApiError(400, "Username and password is required")
        }

        const user = await User.findOne({
            email
        }).populate('role')

        if (!user) {
            throw new ApiError(401, "Unauthorized")
        }

        const isPasswordValid = await user.isPasswordCorrect(password)
        if (!isPasswordValid) {
            throw new ApiError(401, "Unauthorized")
        }

        const accessToken = await generateJwtToken(user._id)

        const loginUser = await User.findById(user._id).select("-password")

        const option = {
            httpOnly: true,
            // secure: true
        }
        // res.header("Authorization", `Bearer ${accessToken}`);


        return res.
            status(200)
            .cookie("accessToken", accessToken, option)
            .json({ token : accessToken});

    }
)

export { login }