import WebSocket, { WebSocketServer } from "ws"
import jwt from "jsonwebtoken"
import dotenv from "dotenv"
import { clearActiveSession, getActiveSession } from "../utils/activeSession.js"
import { Class } from "../models/class.models.js"
import { Attendance } from "../models/attendance.models.js"

dotenv.config()

const clients = new Set()

export const initWebSocketServer = (server) => {

    const wss = new WebSocketServer({ server, path: "/ws" }) // error line

    wss.on("connection", (ws, req) => {
        try {
            const url = new URL(req.url, `http://${req.headers.host}`)
            const token = url.searchParams.get("token")

            if (!token) {
                ws.send(JSON.stringify({
                    event: "ERROR",
                    data: { message: "Unauthorized or invalid token" }
                }))
                return ws.close()
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET)

            ws.user = {
                userId: decoded._id,
                role: decoded.role
            }

            clients.add(ws)

            ws.on("message", async (message) => {
                let parsed

                try {
                    parsed = JSON.parse(message)
                } catch {
                    return ws.send(JSON.stringify({
                        event: "ERROR",
                        data: { message: "Invalid JSON format" }
                    }))
                }

                const { event, data } = parsed

                if (!event) {
                    return ws.send(JSON.stringify({
                        event: "ERROR",
                        data: { message: "Event name is required" }
                    }))
                }

                switch (event) {
                    case "ATTENDANCE_MARKED": {
                        if (ws.user.role !== "teacher") {
                            return ws.send(JSON.stringify({
                                event: "ERROR",
                                data: { message: "Forbidden, teacher event only" }
                            }))
                        }

                        const session = getActiveSession()
                        if (!session) {
                            return ws.send(JSON.stringify({
                                event: "ERROR",
                                data: { message: "No active attendance session" }
                            }))
                        }

                        const { studentId, status } = data
                        session.attendance[studentId] = status

                        clients.forEach((client) => {
                            if (client.readyState === WebSocket.OPEN) {
                                client.send(JSON.stringify({
                                    event: "ATTENDANCE_MARKED",
                                    data: { studentId, status }
                                }))
                            }
                        })
                        break
                    }

                    case "TODAY_SUMMARY": {
                        if (ws.user.role !== "teacher") {
                            return ws.send(JSON.stringify({
                                event: "ERROR",
                                data: { message: "Forbidden, teacher event only" }
                            }))
                        }

                        const session = getActiveSession()
                        if (!session) {
                            return ws.send(JSON.stringify({
                                event: "ERROR",
                                data: { message: "No active attendance session" }
                            }))
                        }

                        const values = Object.values(session.attendance)

                        const present = values.filter(v => v === "present").length
                        const absent = values.filter(v => v === "absent").length
                        const total = present + absent

                        clients.forEach((client) => {
                            if (client.readyState === 1) {
                                client.send(JSON.stringify({
                                    event: "TODAY_SUMMARY",
                                    data: { present, absent, total }
                                }))
                            }
                        })
                        break
                    }

                    case "MY_ATTENDANCE": {
                        if (ws.user.role !== "student") {
                            return ws.send(JSON.stringify({
                                event: "ERROR",
                                data: { message: "Forbidden, student event only" }
                            }))
                        }

                        const session = getActiveSession()
                        if (!session) {
                            return ws.send(JSON.stringify({
                                event: "ERROR",
                                data: { message: "No active attendance session" }
                            }))
                        }

                        const status = session.attendance[ws.user.userId] || "not yet updated"

                        ws.send(JSON.stringify({
                            event: "MY_ATTENDANCE",
                            data: { status }
                        }))
                        break
                    }

                    case "DONE": {
                        if (ws.user.role !== "teacher") {
                            return ws.send(JSON.stringify({
                                event: "ERROR",
                                data: { message: "Forbidden, teacher event only" }
                            }))
                        }

                        const session = getActiveSession()
                        if (!session) {
                            return ws.send(JSON.stringify({
                                event: "ERROR",
                                data: { message: "No active attendance session" }
                            }))
                        }

                        const classDoc = await Class.findById(session.classId)
                        const students = classDoc.studentIds.map(id => id.toString())

                        students.forEach((studentId) => {
                            if (!session.attendance[studentId]) {
                                session.attendance[studentId] = "absent"
                            }
                        })

                        const records = students.map((studentId) => ({
                            classId: session.classId,
                            studentId,
                            status: session.attendance[studentId]
                        }))

                        await Attendance.insertMany(records)

                        const values = Object.values(session.attendance)
                        const present = values.filter(v => v === "present").length
                        const absent = values.filter(v => v === "absent").length
                        const total = present + absent

                        clearActiveSession()

                        clients.forEach((client) => {
                            if (client.readyState === 1) {
                                client.send(JSON.stringify({
                                    event: "DONE",
                                    data: {
                                        message: "Attendance persisted",
                                        present,
                                        absent,
                                        total
                                    }
                                }))
                            }
                        })
                        break
                    }

                    default:
                        ws.send(JSON.stringify({
                            event: "ERROR",
                            data: { message: "Unknown event" }
                        }))
                }
            })

            ws.on("close", () => {
                clients.delete(ws)
                console.log("WS disconnected:", ws.user)
            })

        } catch (error) {
            ws.send(JSON.stringify({
                event: "ERROR",
                data: { message: "Unauthorized or invalid token" }
            }))
            ws.close()
        }
    })
}