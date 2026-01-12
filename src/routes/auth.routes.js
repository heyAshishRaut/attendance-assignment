import { Router } from "express"
import { signUp, login, user_details } from "../controllers/auth.controllers.js"
import verify_user from "../middlewares/auth.middlewares.js"

const router = Router()

// Unsecured
router.route("/sign-up").post(signUp)
router.route("/log-in").post(login)

// Secured
router.route("/me").post(verify_user, user_details)

export default router