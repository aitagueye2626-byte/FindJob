-- CreateTable
CREATE TABLE IF NOT EXISTS "CandidateCvFile" (
    "candidateId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
    "data" BYTEA NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CandidateCvFile_pkey" PRIMARY KEY ("candidateId")
);

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'CandidateCvFile_candidateId_fkey'
    ) THEN
        ALTER TABLE "CandidateCvFile"
          ADD CONSTRAINT "CandidateCvFile_candidateId_fkey"
          FOREIGN KEY ("candidateId") REFERENCES "CandidateProfile"("id")
          ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
