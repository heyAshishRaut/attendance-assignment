import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import http from "http"

import connectDB from "./db/index.js"

import authRouter from "./routes/auth.routes.js"
import healthRouter from "./routes/health.routes.js"
import classRouter from "./routes/class.routes.js"
import attendanceRouter from "./routes/attendance.routes.js"

import { initWebSocketServer } from "./ws/index.js"

dotenv.config()

const app = express()

app.use(express.json())
app.use(cors())

app.use("/api/v1/health", healthRouter)
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/class", classRouter)
app.use("/api/v1/attendance", attendanceRouter)

const PORT = process.env.PORT

const start = async () => {
    try {
        await connectDB()

        const server = http.createServer(app)
        initWebSocketServer(server)

        server.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`)
        })
    } catch (error) {
        process.exit(1)
    }
}

start()