import Router from "express"
import {addStudent, createClass, classDetails, getStudents} from "../controllers/class.controllers.js"
import verifyToken from "../middlewares/auth.middlewares.js"

const router = Router()

// Unsecured

// Secured
router.route("/students").get(verifyToken, getStudents)
router.route("/create").post(verifyToken, createClass)
router.route("/:classId/add-student").post(verifyToken, addStudent)
router.route("/:classId").get(verifyToken, classDetails)

export default router