import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import authRouter from "./routes/auth.routes.js"
import classRouter from "./routes/class.routes.js"

const app = express()

app.use(express.json())
app.use(cors())

app.use("/api/v1/auth", authRouter)
app.use("/api/v1/class", classRouter)
dotenv.config()

const PORT = process.env.PORT || 3001
app.listen(() => {
    console.log(`http://localhost:${PORT}`)
})