import { User } from "../models/user.models.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { classSchema } from "../validators/class.validators.js"
import { Class } from "../models/class.models.js"

const createClass = async (req, res) => {
    try {
        const validateData = classSchema.parse(req.body)
        const { _id, role } = req.user
        const { className } = validateData

        if(role !== "teacher") {
            return res.status(403).json({
                success: false,
                error: "Forbidden, teacher access required"
            })
        }

        const createClass = await Class.create({
            className: className
        })
    } catch (e) {

    }

}