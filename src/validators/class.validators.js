import { z } from "zod"

const classSchema = z.object({
    className: z.string()
})

export { classSchema }