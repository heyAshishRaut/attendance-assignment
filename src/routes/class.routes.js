import { Router } from "express"

import verify_user from "../middlewares/auth.middlewares.js"

const router = Router()

// Secured
router.route("/me").post(verify_user, user_details)

export default router