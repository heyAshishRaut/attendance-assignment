import Router from "express"
import { startAttendance } from "../controllers/attendance.controllers.js"
import verifyToken from "../middlewares/auth.middlewares.js"

const router = Router()

// Unsecured

// Secured
router.route("/start").post(verifyToken, startAttendance)

export default router