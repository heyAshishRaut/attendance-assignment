import jwt from "jsonwebtoken"
import { User } from "../models/user.models.js"

const verifyToken = async (req, res, next) => {
    const token = req.header(`Authorization`)?.replace("Bearer ", "")

    if(!token) {
        return res.status(400).json({
            success: false,
            error: "Unauthorized, token missing or invalid"
        })
    }

    try {
        const user = jwt.verify(token, process.env.JWT_SECRET)

        if(!user) {
            return res.status(400).json({
                success: false,
                error: "Unauthorized, token missing or invalid"
            })
        }

        const findUser = await User.findOne({
            _id: user._id
        })

        if(!findUser) {
            return res.status(404).json({
                success: false,
                error: "User not found"
            })
        }

        req.user = {
            _id: findUser._id,
            role: user.role
        }

        next()
    } catch (e) {
        return res.status(500).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

export default verifyToken