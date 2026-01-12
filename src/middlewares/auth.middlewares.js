import { User } from "../models/user.models.js"
import jwt from "jsonwebtoken"

const verify_user = async (req, res) => {
    const token = req.header("Authorization")?.replace("Bearer ", "")

    if(token) {
        return res.status(401).json({
            success: false,
            error: "Unauthorized, token missing or invalid"
        })
    }

    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET)

        const user = await User.findById(decode?._id)

        if(!user) {
            return res.status(401).json({
                success: false,
                error: "Unauthorized, token missing or invalid"
            })
        }

        const send = {
            _id: user._id,
            role: user.role
        }

        req.user = send
        next()
    } catch (e) {
        return res.status(400).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

export default verify_user