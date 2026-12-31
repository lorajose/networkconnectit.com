// Isolated MySQL 8 integration check. Never run against an application database.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const { PrismaClient, Prisma } = require('@prisma/client');
const url = new URL(process.env.DATABASE_URL || 'mysql://invalid');
if (process.env.CI !== 'true' || url.hostname !== '127.0.0.1' || url.pathname !== '/growth_ci_test') throw new Error('Requires disposable local growth_ci_test database and CI=true.');
const prisma = new PrismaClient();
function load(file, imports) {
 const compiled=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}}).outputText;
 const mod={exports:{}};
 new Function('require','module','exports',compiled)(name=>{
  if(Object.hasOwn(imports,name))return imports[name];
  if(name==='node:crypto')return require(name);
  throw new Error(`Unexpected import ${name}`);
 },mod,mod.exports);
 return mod.exports;
}
async function main() {
 const tables = [
  ['Organization','id VARCHAR(191) PRIMARY KEY'],
  ['ProjectInstallation','id VARCHAR(191) PRIMARY KEY, organizationId VARCHAR(191), name VARCHAR(191), projectCode VARCHAR(191), status VARCHAR(32), updatedAt DATETIME(3)'],
  ['Estimate','id VARCHAR(191) PRIMARY KEY, organizationId VARCHAR(191), title VARCHAR(191), estimateNumber VARCHAR(64), status VARCHAR(32), total DECIMAL(12,2), updatedAt DATETIME(3)'],
  ['BidWorkspace','id VARCHAR(191) PRIMARY KEY, organizationId VARCHAR(191), title VARCHAR(191)'],
  ['BidDocument','id VARCHAR(191) PRIMARY KEY, organizationId VARCHAR(191), bidWorkspaceId VARCHAR(191), fileName VARCHAR(191), documentType VARCHAR(32), createdAt DATETIME(3)'],
  ['OperationsInvoice','id VARCHAR(191) PRIMARY KEY, organizationId VARCHAR(191), status VARCHAR(32), totalAmount DECIMAL(14,2), paidAmount DECIMAL(14,2), dueDate DATETIME(3)'],
  ['OperationsExpense','id VARCHAR(191) PRIMARY KEY, organizationId VARCHAR(191), amount DECIMAL(14,2)'],
  ['OperationsTimeEntry','id VARCHAR(191) PRIMARY KEY, organizationId VARCHAR(191), status VARCHAR(32), regularHours DECIMAL(8,2), overtimeHours DECIMAL(8,2), hourlyPayRateSnapshot DECIMAL(12,2)']
 ];
 for(const [name,columns] of tables) await prisma.$executeRawUnsafe(`CREATE TABLE ${name} (${columns}) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);
 const migration=fs.readFileSync('prisma/migrations/20261231180000_growth_workspace/migration.sql','utf8');
 for(const statement of migration.split(';').map(x=>x.trim()).filter(Boolean)) await prisma.$executeRawUnsafe(statement);
 await prisma.$executeRawUnsafe("INSERT INTO Organization VALUES ('a'),('b')");
 await prisma.$executeRawUnsafe("INSERT INTO ProjectInstallation VALUES ('pa','a','Project A','A','ACTIVE',NOW(3)),('pb','b','Project B','B','ACTIVE',NOW(3))");
 await prisma.$executeRawUnsafe("INSERT INTO Estimate VALUES ('ea','a','Estimate A','A','READY',2500,NOW(3)),('eb','b','Estimate B','B','READY',9000,NOW(3))");
 await prisma.$executeRawUnsafe("INSERT INTO BidWorkspace VALUES ('ba','a','Bid A'),('bb','b','Bid B')");
 await prisma.$executeRawUnsafe("INSERT INTO BidDocument VALUES ('da','a','ba','a.pdf','DRAWING',NOW(3)),('db','b','bb','b.pdf','DRAWING',NOW(3))");
 await prisma.$executeRawUnsafe("INSERT INTO OperationsInvoice VALUES ('ia','a','SENT',1000,200,'2020-01-01'),('draft','a','DRAFT',99999,0,'2020-01-01'),('ib','b','SENT',9000,0,'2020-01-01')");
 await prisma.$executeRawUnsafe("INSERT INTO OperationsExpense VALUES ('xa','a',100),('xb','b',800)");
 await prisma.$executeRawUnsafe("INSERT INTO OperationsTimeEntry VALUES ('ta','a','APPROVED',2,1,20),('tb','b','APPROVED',10,0,500)");
 const policy=load('lib/company-operations/policy.ts',{});
 const growthPolicy=load('lib/growth/policy.ts',{'../company-operations/policy':policy});
 const repo=load('lib/growth/repository.ts',{'@/lib/db':{prisma},'@prisma/client':{Prisma},'@/lib/company-operations/policy':policy,'./policy':growthPolicy});
 const a={id:'user-a',role:'CLIENT_ADMIN',organizationId:'a'};
 const b={id:'user-b',role:'CLIENT_ADMIN',organizationId:'b'};
 const admin={id:'internal',role:'INTERNAL_ADMIN',organizationId:null};
 const input={id:'',version:'',title:'CCTV',customer:'Customer A',value:'2500.50',stage:'NEW',followUpOn:'2027-01-04',nextAction:'Call',projectId:'pa',estimateId:'ea'};
 await repo.saveOpportunity(a,'a',input);
 const first=await repo.getGrowthSnapshot(a,'a');
 assert.equal(first.opportunities.length,1);
 assert.equal(first.financials,null);
 assert.deepEqual(first.projects.map(p=>p.id),['pa']);
 assert.deepEqual(first.estimates.map(p=>p.id),['ea']);
 assert.deepEqual(first.documents.map(p=>p.id),['da']);
 assert.equal(Number(first.pipeline[0].value),2500.5);
 assert.equal(first.projectCount,1);
 const id=first.opportunities[0].id;
 await assert.rejects(()=>repo.getGrowthSnapshot(a,'b'));
 await assert.rejects(()=>repo.getGrowthSnapshot({...a,role:'VIEWER'},'a'));
 await assert.rejects(()=>repo.saveOpportunity(a,'b',input));
 await assert.rejects(()=>repo.saveOpportunity(a,'a',{...input,projectId:'pb'}));
 await assert.rejects(()=>repo.saveOpportunity(a,'a',{...input,estimateId:'eb'}));
 await assert.rejects(()=>repo.saveOpportunity(b,'b',{...input,id,version:'1',projectId:'',estimateId:''}));
 const concurrent=await Promise.allSettled([repo.saveOpportunity(a,'a',{...input,id,version:'1',stage:'QUOTED'}),repo.saveOpportunity(a,'a',{...input,id,version:'1',stage:'QUALIFIED'})]);
 assert.equal(concurrent.filter(r=>r.status==='fulfilled').length,1);
 assert.equal(concurrent.filter(r=>r.status==='rejected').length,1);
 const after=await repo.getGrowthSnapshot(admin,'a');
 assert.equal(after.opportunities[0].version,2);
 for(const [key,value] of Object.entries({invoiced:1000,collected:200,outstanding:800,expenses:100,labor:70,overdue:1})) assert.equal(Number(after.financials[key]),value,key);
 assert.equal((await repo.getGrowthSnapshot(b,'b')).opportunities.length,0);
 await repo.saveOpportunity(a,'a',{...input,id:'',value:'',projectId:'',estimateId:''});
 const unknown=await repo.getGrowthSnapshot(a,'a');
 assert.ok(unknown.opportunities.some(o=>o.value===null));
 assert.equal(unknown.pipeline.reduce((n,r)=>n+Number(r.unknown),0),1);
 console.log('PASS Growth CRM MySQL: migration, real scoped reads/writes, cross-tenant links, concurrent edits, nullable value and financial totals.');
}
main().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>prisma.$disconnect());
