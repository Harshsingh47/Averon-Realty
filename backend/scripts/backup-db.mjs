import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prisma } from '../src/lib/prisma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function jsonReplacer(_key, value) {
  return typeof value === 'bigint' ? value.toString() : value;
}

async function runBackup() {
  const backupDir = path.resolve(__dirname, '../backups');
  await fs.mkdir(backupDir, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outPath = path.join(backupDir, `averon-backup-${stamp}.json`);

  const [
    roles,
    categories,
    properties,
    submissions,
    buyerLeads,
    sellerLeads,
    siteVisits,
    transactions,
    commissions,
    websiteContent,
    auditLogs,
  ] = await Promise.all([
    prisma.role.findMany(),
    prisma.propertyCategory.findMany(),
    prisma.property.findMany({ include: { media: true, verification: true } }),
    prisma.propertySubmission.findMany(),
    prisma.buyerLead.findMany({ include: { contact: true, activities: true } }),
    prisma.sellerLead.findMany({ include: { contact: true, activities: true } }),
    prisma.siteVisit.findMany(),
    prisma.transaction.findMany(),
    prisma.commission.findMany(),
    prisma.websiteContent.findMany(),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 500 }),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    counts: {
      roles: roles.length,
      categories: categories.length,
      properties: properties.length,
      submissions: submissions.length,
      buyerLeads: buyerLeads.length,
      sellerLeads: sellerLeads.length,
      siteVisits: siteVisits.length,
      transactions: transactions.length,
      commissions: commissions.length,
    },
    data: {
      roles,
      categories,
      properties,
      submissions,
      buyerLeads,
      sellerLeads,
      siteVisits,
      transactions,
      commissions,
      websiteContent,
      auditLogs,
    },
  };

  await fs.writeFile(outPath, JSON.stringify(payload, jsonReplacer, 2), 'utf8');
  console.log(`AVERON backup written to ${outPath}`);
}

runBackup()
  .catch((err) => {
    console.error('Backup failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
