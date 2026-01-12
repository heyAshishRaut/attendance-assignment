import { logInSchema, signUpSchema } from "../validators/auth.validators.js"
import { User } from "../models/user.models.js"
import bcrypt from "bcrypt"
import { ZodError } from "zod"
import jwt from "jsonwebtoken"

const signUp = async (req, res) => {
    try {
        const validateData = signUpSchema.parse(req.body)
        const { name, email, password, role } = validateData

        const checkIfExists = await User.findOne({
            email: email
        })

        if(checkIfExists) {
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
    } catch (e) {
        if (e instanceof ZodError) {
            return res.status(400).json({
                success: false,
                error: "Invalid request schema"
            })
        }

        return res.status(500).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

const logIn = async (req, res) => {
    try {
        const validateData = logInSchema.parse(req.body)
        const { email, password } = validateData

        const user = await User.findOne({
            email: email,
        })

        if(!user) {
            return res.status(400).json({
                success: false,
                error: "Invalid email or password"
            })
        }

        const comparePassword = await bcrypt.compare(password, user.password)

        if(!user || !comparePassword) {
            return res.status(400).json({
                success: false,
                error: "Invalid email or password"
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

    } catch (e) {
        if (e instanceof ZodError) {
            return res.status(400).json({
                success: false,
                error: "Invalid request schema"
            })
        }

        return res.status(500).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

const userDetails = async (req, res) => {
    const { _id, role } = req.user

    try {
        const user = await User.findById({
            _id: _id
        })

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
        return res.status(500).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

export { signUp, logIn, userDetails }