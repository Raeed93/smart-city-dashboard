import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. Create WasteBins
  const wasteBin1 = await prisma.wasteBin.upsert({
    where: { id: 1 }, // Use a unique identifier for upsert, or just `create` if you want to always add
    update: {}, // No updates if it already exists
    create: {
      location: 'Downtown Park',
      fillLevel: 75,
    },
  });
  const wasteBin2 = await prisma.wasteBin.upsert({
    where: { id: 2 },
    update: {},
    create: {
      location: 'Financial District',
      fillLevel: 30,
    },
  });
  console.log(`Created waste bins: ${wasteBin1.id}, ${wasteBin2.id}`);

  // 2. Create TrafficSensors
  const trafficSensor1 = await prisma.trafficSensor.upsert({
    where: { id: 1 },
    update: {},
    create: {
      location: 'Main Street Bridge',
      vehicleCount: 120,
    },
  });
  const trafficSensor2 = await prisma.trafficSensor.upsert({
    where: { id: 2 },
    update: {},
    create: {
      location: 'Highway 10 Exit',
      vehicleCount: 85,
    },
  });
  console.log(`Created traffic sensors: ${trafficSensor1.id}, ${trafficSensor2.id}`);

  // 3. Create some initial Readings, linking them to the new entities
  await prisma.reading.upsert({
    where: { id: 1 },
    update: {},
    create: {
      sensorId: 1, // A generic sensor ID
      value: 25.5, // Temperature reading
      timestamp: new Date('2023-10-27T10:00:00Z'),
      trafficSensorId: trafficSensor1.id, // Link to traffic sensor 1
    },
  });

  await prisma.reading.upsert({
    where: { id: 2 },
    update: {},
    create: {
      sensorId: 2, // Another generic sensor ID
      value: 80,   // Fill level reading (could be from another waste bin sensor type)
      timestamp: new Date('2023-10-27T10:05:00Z'),
      wasteBinId: wasteBin1.id, // Link to waste bin 1
    },
  });

  await prisma.reading.upsert({
    where: { id: 3 },
    update: {},
    create: {
      sensorId: 3,
      value: 70,
      timestamp: new Date('2023-10-27T10:10:00Z'),
      trafficSensorId: trafficSensor2.id,
    },
  });

  await prisma.reading.upsert({
    where: { id: 4 },
    update: {},
    create: {
      sensorId: 4,
      value: 40,
      timestamp: new Date('2023-10-27T10:15:00Z'),
      wasteBinId: wasteBin2.id,
    },
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });