import Router from "express"
import { signUp, logIn, userDetails } from "../controllers/auth.controllers.js"
import verifyToken from "../middlewares/auth.middlewares.js"

const router = Router()

// Unsecured
router.route("/sign-up").post(signUp)
router.route("/log-in").post(logIn)

// Secured
router.route("/me").post(verifyToken, userDetails)

export default router