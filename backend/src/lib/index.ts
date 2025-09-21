import { createServer } from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";
import app from "../app";   // ✅ Import backend app, not frontend

dotenv.config();

const port = process.env.PORT ?? 4000;
const server = createServer(app);

// optional realtime socket.io
export const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || "*" },
});

io.on("connection", (socket) => {
  console.log("socket connected", socket.id);
});

server.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});