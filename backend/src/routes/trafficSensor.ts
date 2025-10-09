import { Router } from 'express';
import prisma from '../lib/prisma';

const router = Router();

router.get('/', async (req, res) => {
  const sensors = await prisma.sensor.findMany();
  res.json(sensors);
});

router.post('/', async (req, res) => {
  const { name, type, lat, lng } = req.body;
  if (!name || !type) return res.status(400).json({ error: 'Missing' });
  const newSensor = await prisma.sensor.create({
    data: { name, type, lat: Number(lat ?? 0), lng: Number(lng ?? 0) }
  });
  res.status(201).json(newSensor);
});
