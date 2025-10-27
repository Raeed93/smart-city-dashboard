-- DropForeignKey
ALTER TABLE "public"."Reading" DROP CONSTRAINT "Reading_sensorId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Reading" DROP CONSTRAINT "Reading_sensorId_wasteBin_fkey";

-- AlterTable
ALTER TABLE "Reading" ADD COLUMN     "trafficSensorId" INTEGER,
ADD COLUMN     "wasteBinId" INTEGER;

-- AddForeignKey
ALTER TABLE "Reading" ADD CONSTRAINT "Reading_trafficSensorId_fkey" FOREIGN KEY ("trafficSensorId") REFERENCES "TrafficSensor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reading" ADD CONSTRAINT "Reading_wasteBinId_fkey" FOREIGN KEY ("wasteBinId") REFERENCES "WasteBin"("id") ON DELETE SET NULL ON UPDATE CASCADE;
