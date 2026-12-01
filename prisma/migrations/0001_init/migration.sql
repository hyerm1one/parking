-- CreateTable
CREATE TABLE "Destination" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "distanceKm" DOUBLE PRECISION NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "mockX" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "mockY" DOUBLE PRECISION NOT NULL DEFAULT 45,
    "entranceLabel" TEXT NOT NULL,
    "recentNote" TEXT,
    "recentOrder" INTEGER,

    CONSTRAINT "Destination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Spot" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ground" TEXT NOT NULL,
    "floorLabel" TEXT NOT NULL,
    "shortHourly" INTEGER NOT NULL,
    "regularHourly" INTEGER NOT NULL,
    "unitMin" INTEGER NOT NULL DEFAULT 30,
    "dayMax" INTEGER NOT NULL,
    "regularDayMax" INTEGER NOT NULL,
    "carFit" TEXT NOT NULL,
    "fitNote" TEXT NOT NULL,
    "rampWidth" TEXT NOT NULL,
    "spaceSize" TEXT NOT NULL,
    "heightLimit" TEXT NOT NULL,
    "oneWay" TEXT NOT NULL,
    "charger" TEXT,
    "nightOut" TEXT NOT NULL,
    "rule" TEXT NOT NULL,
    "access" TEXT NOT NULL,
    "photoDate" TEXT NOT NULL,
    "maxUntil" TEXT NOT NULL DEFAULT '22:00',
    "allowedUntil" TEXT NOT NULL DEFAULT '17:30',
    "untilOverride" JSONB,
    "blockedDates" TEXT[],
    "blockLastSession" BOOLEAN NOT NULL DEFAULT false,
    "scenes" JSONB NOT NULL,

    CONSTRAINT "Spot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DestinationSpot" (
    "destinationId" TEXT NOT NULL,
    "spotId" TEXT NOT NULL,
    "walkMin" INTEGER NOT NULL,
    "driveMin" INTEGER NOT NULL,
    "mockX" DOUBLE PRECISION NOT NULL,
    "mockY" DOUBLE PRECISION NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "DestinationSpot_pkey" PRIMARY KEY ("destinationId","spotId")
);

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT,
    "destinationId" TEXT,
    "vehiclePlate" TEXT NOT NULL,
    "payment" TEXT,
    "endMode" TEXT,
    "backups" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookingSession" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "spotId" TEXT NOT NULL,
    "seq" INTEGER NOT NULL,
    "date" TEXT NOT NULL,
    "entry" TEXT NOT NULL,
    "end" TEXT,
    "allowedUntil" TEXT NOT NULL,
    "walkMin" INTEGER NOT NULL,
    "hourly" INTEGER NOT NULL,
    "dayMax" INTEGER NOT NULL,
    "isSubstitute" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'RESERVED',
    "prepaid" INTEGER NOT NULL DEFAULT 0,
    "extraPaid" INTEGER NOT NULL DEFAULT 0,
    "endedAt" TEXT,
    "actualFee" INTEGER,
    "refund" INTEGER,

    CONSTRAINT "BookingSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "props" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Booking_participantId_idx" ON "Booking"("participantId");

-- CreateIndex
CREATE INDEX "BookingSession_bookingId_idx" ON "BookingSession"("bookingId");

-- CreateIndex
CREATE INDEX "Event_participantId_createdAt_idx" ON "Event"("participantId", "createdAt");

-- AddForeignKey
ALTER TABLE "DestinationSpot" ADD CONSTRAINT "DestinationSpot_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DestinationSpot" ADD CONSTRAINT "DestinationSpot_spotId_fkey" FOREIGN KEY ("spotId") REFERENCES "Spot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookingSession" ADD CONSTRAINT "BookingSession_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookingSession" ADD CONSTRAINT "BookingSession_spotId_fkey" FOREIGN KEY ("spotId") REFERENCES "Spot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

