import express from 'express';
import prisma from '../lib/prisma'; // Import from lib/prisma.ts
import { io } from '../index'; // Import io to emit events

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const sensorIdQueryParam = req.query.sensorId;
    let sensorId: number | undefined;

    if (typeof sensorIdQueryParam === 'string' && !isNaN(Number(sensorIdQueryParam))) {
      sensorId = Number(sensorIdQueryParam);
    }

    const whereClause: { sensorId?: number } = {};
    if (sensorId !== undefined) {
      whereClause.sensorId = sensorId;
    }

    const readings = await prisma.reading.findMany({
      where: whereClause,
      orderBy: {
        timestamp: "desc"
      },
      take: 200
    });

    res.json(readings);
  } catch (error) {
    console.error("Error fetching readings from Prisma:", error);
    if (error instanceof Error) {
      res.status(500).json({ error: "Failed to fetch readings: " + error.message });
    } else {
      res.status(500).json({ error: "Failed to fetch readings due to an unknown error." });
    }
  }
});

// POST endpoint to add new readings (useful for testing)
router.post('/', async (req, res) => {
  try {
    const { sensorId, value } = req.body;
    
    const newReading = await prisma.reading.create({
      data: {
        sensorId,
        value
      }
    });

    // Emit to all connected WebSocket clients
    io.emit('new-reading', newReading);

    res.status(201).json(newReading);
  } catch (error) {
    console.error("Error creating reading:", error);
    if (error instanceof Error) {
      res.status(500).json({ error: "Failed to create reading: " + error.message });
    } else {
      res.status(500).json({ error: "Failed to create reading due to an unknown error." });
    }
  }
});

export default router;