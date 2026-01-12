import z from "zod"

const classSchema = z.object({
    className: z.string()
})

const addStudentSchema = z.object({
    studentId: z.string()
})
export { classSchema, addStudentSchema }