import mongoose, {Schema} from "mongoose"

const attendanceSchema = new Schema({
        classId: {
            type: Schema.Types.ObjectId,
            ref: "Class",
            required: true
        },
        studentId: {
            type: Schema.Types.ObjectId,
            ref: "User"
        },
        status: {
            type: String,
            enum: ["present", "absent"],
            default: null
        }
    },
    {
        timestamps: true
    }
)

export const Attendance = mongoose.model("Attendance", attendanceSchema)