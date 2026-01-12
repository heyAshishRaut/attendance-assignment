import { z } from "zod"

const signUpSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.email("Invalid email format"),
    password: z.string().min(6, "Min. 6 Characters"),
    role: z.enum(["teacher", "student"])
})

const loginSchema = z.object({
    email: z.email("Invalid email format"),
    password: z.string().min(6, "Min. 6 Characters")
})

export { signUpSchema, loginSchema }