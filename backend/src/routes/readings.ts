
import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient(); // Initialize Prisma Client

router.get('/', async (req, res) => {
  try {
    const sensorIdQueryParam = req.query.sensorId;
    let sensorId: number | undefined;

    // Only parse sensorId if it's provided and can be converted to a number
    if (typeof sensorIdQueryParam === 'string' && !isNaN(Number(sensorIdQueryParam))) {
      sensorId = Number(sensorIdQueryParam);
    }

    // Build the `where` clause conditionally
    const whereClause: { sensorId?: number } = {};
    if (sensorId !== undefined) {
      whereClause.sensorId = sensorId;
    }

    const readings = await prisma.reading.findMany({
      where: whereClause, // Apply the conditional where clause
      orderBy: {
        timestamp: "desc"
      },
      take: 200 // Limit to 200 readings
    });

    res.json(readings);
  } catch (error) {
    console.error("Error fetching readings from Prisma:", error);
    // You might want to handle PrismaClientKnownRequestError for more specific error messages
    if (error instanceof Error) {
        res.status(500).json({ error: "Failed to fetch readings: " + error.message });
    } else {
        res.status(500).json({ error: "Failed to fetch readings due to an unknown error." });
    }
  } finally {
    // It's generally not recommended to disconnect PrismaClient after every request in a long-running server.
    // It's better to initialize it once globally and let it manage connections.
    // await prisma.$disconnect(); // Consider removing this if it's causing issues or is unnecessary
  }
});

export default router;