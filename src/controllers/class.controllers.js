import { addStudentSchema, classSchema } from "../validators/class.validators.js"
import { Class } from "../models/class.models.js"
import { User } from "../models/user.models.js"
import { ZodError } from "zod"
import { Attendance } from "../models/attendance.models.js"
import { getActiveSession, setActiveSession } from "../utils/activeSession.js"

const createClass = async (req, res) => {
    try {
        const validateData = classSchema.parse(req.body)
        const { className } = validateData

        const { _id, role } = req.user

        if(role !== "teacher") {
            return res.status(403).json({
                success: false,
                error: "Forbidden, teacher access required"
            })
        }

        const createClass = await Class.create({
            className: className,
            teacherId: _id
        })

        return res.status(201).json({
            data: {
                _id: createClass._id,
                className: createClass.className,
                teacherId: createClass.teacherId,
                studentIds: createClass.studentIds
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

const addStudent = async (req, res) => {
    try {
        const classId = req.params.classId
        const validateData = addStudentSchema.parse(req.body)
        const { studentId } = validateData
        
        const { _id, role } = req.user

        if(role !== "teacher") {
            return res.status(403).json({
                success: false,
                error: "Forbidden, teacher access required"
            })
        }

        const classDetails = await Class.findById({
            _id: classId,
            teacherId: _id
        })

        if(!classDetails) {
            return res.status(403).json({
                success: false,
                error: "Class not found"
            })
        }

        if(!classDetails.teacherId.equals(_id)) {
            return res.status(403).json({
                success: false,
                error: "Forbidden, not class teacher"
            })
        }

        const studentDetails = await User.findById({
            _id: studentId,
            role: "student"
        })

        if(!studentDetails) {
            return res.status(404).json({
                success: false,
                error: "Student not found"
            })
        }

        const addStudent = await Class.findByIdAndUpdate(
            classId,
            {
                $addToSet: {
                    studentIds: studentId
                }
            },
            {
                new: true
            }
        )

        return res.status(200).json({
            success: false,
            data: {
                _id: addStudent._id,
                className: addStudent.className,
                teacherId: addStudent.teacherId,
                studentIds: addStudent.studentIds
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

const classDetails = async (req, res) => {
    try {
        const { _id, role } = req.user
        const classId = req.params.classId

        const details = await Class.findById({
            _id: classId
        }).populate("studentIds", "name email")

        if(!details) {
            return res.status(404).json({
                success: false,
                error: "Class not found"
            })
        }

        if(role === "teacher" && !details.teacherId.equals(_id)) {
            return res.status(403).json({
                success: false,
                error: "Forbidden, not class teacher"
            })
        }

        if(role === "student") {
            const studentId = details.studentIds.some((student) => student._id.toString() === _id)

            if(!studentId) {
                return res.status(403).json({
                    success: false,
                    error: "Forbidden, not class teacher"
                })
            }
        }

        return res.status(200).json({
            success: true,
            data: {
                _id: details._id,
                className: details.className,
                teacherId: details.teacherId,
                students: details.studentIds.map((student) => ({
                    _id: student._id,
                    name: student.name,
                    email: student.email
                }))
            }
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

const getStudents = async (req, res) => {
    try {
        const { _id, role } = req.user

        if(role !== "teacher") {
            return res.status(403).json({
                success: false,
                error: "Forbidden, teacher access required"
            })
        }

        const allClasses = await Class.find({
            teacherId: _id
        }).populate("studentIds", "name email")

        if(allClasses.length === 0) {
            return res.status(200).json({
                success: true,
                data: []
            })
        }

        const studentsMap = new Map()

        allClasses.forEach((cls) => {
            cls.studentIds.forEach((student) => {
                studentsMap.set(student._id.toString(), {
                    _id: student._id,
                    name: student.name,
                    email: student.email
                })
            })
        })

        const students = Array.from(studentsMap.values())

        return res.status(200).json({
            success: true,
            data: students
        })
    } catch (e) {
        console.error("getStudents error:", e)
        return res.status(500).json({
            success: false,
            error: `Something went wrong`
        })
    }
}

const myAttendance = async (req, res) => {
    try {
        const classId = req.params.classId
        const { _id, role } = req.user

        if(role !== "student") {
            return res.status(403).json({
                success: false,
                error: "Forbidden, student access required"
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

        const isEnrolled = findClass.studentIds.some(
            (studentId) => studentId.equals(_id)
        )

        if(!isEnrolled) {
            return res.status(404).json({
                success: false,
                error: "Student not found"
            })
        }

        const attendance = await Attendance.findOne({
            classId: classId,
            studentId: _id
        })

        return res.status(200).json({
            success: true,
            data: {
                classId: classId,
                status: attendance ? attendance.status : null
            }
        })

    } catch (e) {
        return res.status(500).json({
            success: false,
            error: "Something went wrong"
        })
    }
}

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

export { createClass, addStudent, classDetails, getStudents, myAttendance, startAttendance }