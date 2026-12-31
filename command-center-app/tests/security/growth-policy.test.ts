import test from "node:test";
import assert from "node:assert/strict";
import { scopedOrganizationId } from "../../lib/company-operations/policy";
import { followUpDue, normalizeOpportunity } from "../../lib/growth/policy";
import { routeAccess } from "../../lib/rbac";
const input = { title:"CCTV", customer:"Cliente", stage:"NEW", value:"", followUpOn:"", nextAction:"Llamar" };
test("growth requires admin access and rejects tenant switching",()=>{
 const actor={id:"u",organizationId:"tenant-a",role:"CLIENT_ADMIN" as const};
 assert.equal(scopedOrganizationId(actor,"tenant-a"),"tenant-a");
 assert.throws(()=>scopedOrganizationId(actor,"tenant-b"));
 assert.throws(()=>scopedOrganizationId({...actor,role:"VIEWER"},"tenant-a"));
 assert.equal((routeAccess.growth as readonly string[]).includes("VIEWER"),false);
});
test("unknown opportunity value is not silently stored as zero",()=>{
 assert.equal(normalizeOpportunity(input).value,null);
 assert.equal(normalizeOpportunity({...input,value:"0"}).value,0);
 assert.equal(normalizeOpportunity({...input,value:"3250.50"}).value,3250.5);
 for (const value of ["-1","NaN","Infinity","1.001","10000000000"]) assert.throws(()=>normalizeOpportunity({...input,value}));
});
test("invalid dates and stages cannot be stored",()=>{
 assert.throws(()=>normalizeOpportunity({...input,followUpOn:"2027-02-30"}));
 assert.throws(()=>normalizeOpportunity({...input,stage:"PAID"}));
 assert.throws(()=>normalizeOpportunity({...input,title:" "}));
 assert.equal(normalizeOpportunity({...input,followUpOn:"2027-01-04"}).followUpOn?.toISOString(),"2027-01-04T00:00:00.000Z");
});
test("follow-ups include today but exclude closed opportunities",()=>{
 assert.equal(followUpDue("2027-01-04","NEW","2027-01-04"),true);
 assert.equal(followUpDue("2027-01-05","NEW","2027-01-04"),false);
 for(const stage of ["WON","LOST","ARCHIVED"]) assert.equal(followUpDue("2027-01-01",stage,"2027-01-04"),false);
 assert.equal(followUpDue(null,"NEW","2027-01-04"),false);
});
