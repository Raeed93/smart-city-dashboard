import prisma from '../lib/prisma';

async function main() {
  await prisma.sensor.createMany({
    data: [
      { name: 'Bin A', type: 'waste', lat: 21.5433, lng: 39.1723 },
      { name: 'Traffic 1', type: 'traffic', lat: 21.5440, lng: 39.1750 }
    ],
    skipDuplicates: true
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());
