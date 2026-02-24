import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/users.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Role } from "../models/roles.model.js";


const registerUser = asyncHandler(
    async (req, res) => {
        const { name, email, password, role } = req.body
        if (
            [name, email, password, role].some((field) => field?.trim() === "")

        ) {
            throw new ApiError(400, `${field} is required`)
        }

        const existedUser = await User.findOne(
            {
                email
            }
        )

        if (existedUser) {
            throw new ApiError(400, "User with email already exists")
        }

        const roleI = await Role.findOne({ name: role })

        const user = await User.create({
            name,
            email,
            password,
            role: roleI._id
        })

        const createdUser = await User.findById(user._id).select("-password")

        if (!createdUser) {
            throw new ApiError(500, "There is something wrong while user create in database")
        }

        const fUser = {
            id: createdUser._id,
            name: createdUser.name,
            email: createdUser.email,
            role: {
                id: createdUser.role._id,
                name: createdUser.role.name
            },
            created_at: createdUser.created_at
        }

        return res.status(201).json(
            new ApiResponse(200, fUser, "User Registered Succesfully")
        )
    }
)

const getUser = async (req, res) => {
    try {
        const users = await User.find().populate('role').select("-password")
        const resp = users.map(user => ({
            id: user._id,
            name: user.name,
            email: user.email,
            role: {
                id: user.role._id,
                name: user.role.name
            },
            created_at: user.created_at


        }))

        return res
            .status(201)
            .json(
                new ApiResponse(
                    201, resp
                )
            )
    } catch (error) {
        throw new ApiError(500, "Server Error")
    }
}





const logout = asyncHandler(
    async (req, res) => {
        const option = {
            httpOnly: true,
            // secure: true
        }

        return res
            .status(200)
            .clearCookie("accessToken", option)
            .json(new ApiResponse(200, "User Logout"))
    }
)



export {
    registerUser,
    logout,
    getUser
}