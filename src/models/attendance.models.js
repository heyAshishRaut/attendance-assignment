import mongoose, { Schema } from "mongoose"

const attendanceSchema = new Schema({
        className: {
            type: String,
            required: true
        },
        classId: {
            type: Schema.Types.ObjectId,
            ref: "Class",
            required: true
        },
        studentId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        status: {
            type: String,
            enum: ["present", "absent"],
            required: true
        }
    },
    {
        timestamps: true
    }
)

export const Attendance = mongoose.model("Attendance", attendanceSchema)