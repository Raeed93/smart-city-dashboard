import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import your routes
import readingsRouter from './routes/readings';
// import trafficSensorRouter from './routes/trafficSensor'; // Assuming you'll create these later
// import wasteBinsRouter from './routes/wasteBins';       // Assuming you'll create these later

// Load environment variables from .env file
dotenv.config();

const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO with CORS
export const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173", // Allow requests from your frontend
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 4000; // Backend will run on port 4000

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
})); // Enable CORS for all routes
app.use(helmet()); // Add security headers
app.use(morgan('dev')); // Logger for HTTP requests (dev format)
app.use(express.json()); // Parse JSON bodies

// Define API routes
app.use('/api/readings', readingsRouter);
// app.use('/api/traffic-sensors', trafficSensorRouter); // Example
// app.use('/api/waste-bins', wasteBinsRouter);         // Example

// Basic root route
app.get('/', (req, res) => {
  res.send('Smart City Dashboard Backend API is running! 🚀');
});

// Start the server
httpServer.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`WebSocket server running on ws://localhost:${PORT}`);
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('A user connected via WebSocket:', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });

  // Example: Listen for 'ping' from client and send 'pong'
  socket.on('ping', (callback) => {
    console.log('Received ping from client');
    callback('pong');
  });
});
