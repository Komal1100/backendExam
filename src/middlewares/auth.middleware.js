import jwt from "jsonwebtoken";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/users.model.js";

const verifyUser = async (req, res, next) => {
    try {
        const accessToken = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")
        // const accessToken = req.headers.authorization?.replace("Bearer ", "")
        if (!accessToken) {
            throw new ApiError(401, "unauthorized request")
        }

        const decodedToken = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET)
        const user = await User.findById(decodedToken?._id).select("-password")
        
        if (!user) {
            throw new ApiError(401, "Invalid Token")
        }

        req.user = decodedToken
        console.log(decodedToken)
        next()
    } catch (error) {
        throw new ApiError(401, error.message || "Invalid access token")

    }
}

const authorize = (...roles) => {
    
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
}

export {verifyUser , authorize}