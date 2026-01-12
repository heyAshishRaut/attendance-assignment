import { User } from "../models/user.models.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

import { signUpSchema, loginSchema } from "../validators/auth.validators.js"

const signUp = async (req, res) => {
    try {
        const validateData = signUpSchema.parse(req.body)
        const { name, email, password, role } = validateData

        const alreadyExists = await User.findOne({
            email: email
        })

        if(alreadyExists) {
            return res.status(400).json({
                success: false,
                error: "Email already exists"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await User.create({
            name: name,
            email: email,
            password: hashedPassword,
            role: role
        })

        return res.status(201).json({
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
    } catch (error) {
        if (error.name === "ZodError") {
            return res.status(400).json({
                success: false,
                error: "Invalid request schema"
            })
        }

        return res.status(400).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

const login = async (req, res) => {
    try {
        const validateData = loginSchema.parse(req.body)
        const { email, password } = validateData

        const user = await User.findOne({
            email: email
        })

        if(!user) {
            return res.status(400).json({
                success: false,
                error: "Invalid email"
            })
        }

        const validatePassword = await bcrypt.compare(password, user.hashedPassword)

        if(!validatePassword) {
            return res.status(400).json({
                success: false,
                error: "Invalid password"
            })
        }

        const token = jwt.sign(
            {
                _id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET
        )

        return res.status(200).json({
            success: true,
            data: {
                token: token
            }
        })
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

const user_details = async (req, res) => {
    const { _id, role } = req.user

    try {
        const user = User.findById({
            _id: _id
        })

        if(!user) {
            return res.status(400).json({
                success: false,
                error: "User not found"
            })
        }

        return res.status(200).json({
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
    } catch (e) {
        return res.status(400).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

export { signUp, login, user_details }