-- AlterTable
ALTER TABLE "CRMRuleConfig" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "convertedFromLeadAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "budgetMax" DOUBLE PRECISION,
ADD COLUMN     "budgetMin" DOUBLE PRECISION,
ADD COLUMN     "budgetNotes" TEXT,
ADD COLUMN     "contactedAt" TIMESTAMP(3),
ADD COLUMN     "convertedById" INTEGER,
ADD COLUMN     "convertedToCustomerAt" TIMESTAMP(3),
ADD COLUMN     "isDecisionMaker" BOOLEAN,
ADD COLUMN     "leadSource" TEXT NOT NULL DEFAULT 'WALK_IN_ENTRY',
ADD COLUMN     "lossReason" TEXT,
ADD COLUMN     "lostAt" TIMESTAMP(3),
ADD COLUMN     "ownerId" INTEGER,
ADD COLUMN     "pipelineStage" TEXT NOT NULL DEFAULT 'NEW_LEAD',
ADD COLUMN     "proposalSentAt" TIMESTAMP(3),
ADD COLUMN     "purchaseTimeline" TEXT,
ADD COLUMN     "qualificationNotes" TEXT,
ADD COLUMN     "qualifiedAt" TIMESTAMP(3),
ADD COLUMN     "winReason" TEXT,
ADD COLUMN     "wonAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "LeadScoreSnapshot" ALTER COLUMN "reasonCodes" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "Lead_leadSource_idx" ON "Lead"("leadSource");

-- CreateIndex
CREATE INDEX "Lead_pipelineStage_idx" ON "Lead"("pipelineStage");

-- CreateIndex
CREATE INDEX "Lead_ownerId_pipelineStage_idx" ON "Lead"("ownerId", "pipelineStage");

-- CreateIndex
CREATE INDEX "Lead_nextFollowUp_pipelineStage_idx" ON "Lead"("nextFollowUp", "pipelineStage");

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lead" ADD CONSTRAINT "Lead_convertedById_fkey" FOREIGN KEY ("convertedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
