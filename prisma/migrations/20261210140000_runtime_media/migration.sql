-- Runtime uploads remain available across application rebuilds and replicas.
ALTER TABLE "Media" ADD COLUMN "data" BYTEA;
