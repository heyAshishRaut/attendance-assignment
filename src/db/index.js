import mongoose from "mongoose"
import dotenv from "dotenv"

dotenv.config()

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DB_STRING)
        console.log(`DB connected`)
    } catch (e) {
        console.log(`DB connection failed - ` + e.message)
        process.exit(1)
    }
}

export default connectDB