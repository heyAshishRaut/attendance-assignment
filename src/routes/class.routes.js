import Router from "express"
import { addStudent, createClass, classDetails, getStudents, myAttendance } from "../controllers/class.controllers.js"
import verifyToken from "../middlewares/auth.middlewares.js"

const router = Router()

// Unsecured

// Secured
router.route("/students").get(verifyToken, getStudents)
router.route("/create").post(verifyToken, createClass)
router.route("/:classId/add-student").post(verifyToken, addStudent)
router.route("/:classId").get(verifyToken, classDetails)
router.route("/:classId/my-attendance").get(verifyToken, myAttendance)

export default router