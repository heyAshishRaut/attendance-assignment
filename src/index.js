import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import connectDB from "./db/index.js"
import authRouter from "./routes/auth.routes.js"
import healthRouter from "./routes/health.routes.js"
import classRouter from "./routes/class.routes.js"

dotenv.config()

connectDB()
    .then(() => console.log(`Connected`))
    .catch((e) => console.log(`Connection failed`))

const app = express()

app.use(express.json())
app.use(cors())

app.use("/api/v1/health", healthRouter)
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/class", classRouter)

const PORT = process.env.PORT

const start = async () => {
    try {
        await connectDB()

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`)
        })
    } catch (error) {
        process.exit(1)
    }
}

start()