import { Class } from "../models/class.models.js"
import { getActiveSession, setActiveSession } from "../utils/activeSession.js"

const startAttendance = async (req, res) => {
    try {
        const { _id, role } = req.user
        const { classId } = req.body

        if(role !== "teacher") {
            return res.status(403).json({
                success: false,
                error: "Forbidden, teacher access required"
            })
        }

        const findClass = await Class.findById({
            _id: classId
        })

        if(!findClass) {
            return res.status(404).json({
                success: false,
                error: "Class not found"
            })
        }

        if(!findClass.teacherId.equals(_id)) {
            return res.status(403).json({
                success: false,
                error: "Forbidden, not class teacher"
            })
        }

        if(getActiveSession()) {
            return res.status(400).json({
                success: false,
                error: "Session Active"
            })
        }

        const session = {
            classId: classId,
            startedAt: new Date().toISOString(),
            attendance: { }
        }

        setActiveSession(session)

        return res.status(200).json({
            success: true,
            data: {
                classId: classId,
                startedAt: session.startedAt
            }
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

export { startAttendance }