-- Opportunity links are also checked against organizationId in the repository.
CREATE TABLE GrowthOpportunity (
  id VARCHAR(191) NOT NULL PRIMARY KEY,
  organizationId VARCHAR(191) NOT NULL,
  title VARCHAR(191) NOT NULL,
  customer VARCHAR(191) NOT NULL,
  contact VARCHAR(255) NULL,
  source VARCHAR(191) NULL,
  stage ENUM('NEW','QUALIFIED','QUOTED','NEGOTIATION','WON','LOST','ARCHIVED') NOT NULL DEFAULT 'NEW',
  value DECIMAL(12,2) NULL,
  nextAction VARCHAR(500) NULL,
  followUpOn DATE NULL,
  notes TEXT NULL,
  projectId VARCHAR(191) NULL,
  estimateId VARCHAR(191) NULL,
  version INT NOT NULL DEFAULT 1,
  createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX GrowthOpportunity_org_stage (organizationId, stage),
  INDEX GrowthOpportunity_org_followup (organizationId, followUpOn),
  CONSTRAINT GrowthOpportunity_org_fk FOREIGN KEY (organizationId) REFERENCES Organization(id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT GrowthOpportunity_project_fk FOREIGN KEY (projectId) REFERENCES ProjectInstallation(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT GrowthOpportunity_estimate_fk FOREIGN KEY (estimateId) REFERENCES Estimate(id) ON DELETE SET NULL ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
