import { Router } from 'express';
import prisma from '../lib/prisma';
import { io } from '../lib/index'; // only if you used index export for io


const router = Router();

router.post('/', async (req, res) => {
  const { sensorId, value } = req.body;
  if (!sensorId || value == null) return res.status(400).json({ error: 'Missing' });

  const reading = await prisma.reading.create({
    data: { sensorId: Number(sensorId), value: Number(value) }
  });

  // realtime push (if socket is active)
  try { io.emit('new-reading', reading); } catch (e) {}

  return res.status(201).json(reading);
});

router.get('/', async (req, res) => {
  const sensorId = Number(req.query.sensorId);
  const readings = await prisma.reading.findMany({
    where: { sensorId },
    orderBy: { timestamp: 'desc' },
    take: 200
  });
  res.json(readings);
});

export default router;