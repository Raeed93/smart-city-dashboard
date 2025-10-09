-- CreateTable
CREATE TABLE "public"."WasteBin" (
    "id" SERIAL NOT NULL,
    "location" TEXT NOT NULL,
    "fillLevel" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WasteBin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."TrafficSensor" (
    "id" SERIAL NOT NULL,
    "location" TEXT NOT NULL,
    "vehicleCount" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrafficSensor_pkey" PRIMARY KEY ("id")
);
