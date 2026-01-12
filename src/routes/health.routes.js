import Router from "express"
import { health } from "../controllers/health.controllers.js"

const router = Router()

// Unsecured
router.route("/").get(health)

// Secured

export default router