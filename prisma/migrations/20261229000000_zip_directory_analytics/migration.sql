CREATE TABLE "PostalZip" (
  "zip" VARCHAR(5) NOT NULL,
  "state" VARCHAR(2) NOT NULL,
  "city" TEXT NOT NULL,
  "cityKey" TEXT NOT NULL,
  CONSTRAINT "PostalZip_pkey" PRIMARY KEY ("zip", "state", "cityKey")
);

CREATE INDEX "PostalZip_state_zip_cityKey_idx" ON "PostalZip"("state", "zip", "cityKey");
CREATE INDEX "PostalZip_cityKey_state_zip_idx" ON "PostalZip"("cityKey" text_pattern_ops, "state", "zip");
CREATE INDEX "PostalZip_zip_idx" ON "PostalZip"("zip" varchar_pattern_ops);

CREATE TABLE "ZipArea" (
  "zip" VARCHAR(5) NOT NULL,
  CONSTRAINT "ZipArea_pkey" PRIMARY KEY ("zip")
);

CREATE TABLE "UsageBucket" (
  "hour" TIMESTAMP(3) NOT NULL,
  "event" TEXT NOT NULL,
  "country" VARCHAR(2) NOT NULL,
  "source" TEXT NOT NULL,
  "device" TEXT NOT NULL,
  "path" TEXT NOT NULL,
  "count" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "UsageBucket_pkey" PRIMARY KEY ("hour", "event", "country", "source", "device", "path")
);

CREATE INDEX "UsageBucket_event_hour_idx" ON "UsageBucket"("event", "hour");
