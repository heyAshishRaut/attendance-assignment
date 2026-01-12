import z from "zod"

const signUpSchema = z.object({
    name: z.string(),
    email: z.email(),
    password: z.string().min(6, "Min. 6 characters"),
    role: z.enum(["teacher", "student"])
})

const logInSchema = z.object({
    email: z.email(),
    password: z.string().min(6, "Min. 6 characters"),
})

export { signUpSchema, logInSchema }