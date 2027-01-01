const fs=require('node:fs');
const v=require('../projects/models/src/lib/admin-operations.ts');
try{
 const [kind,id,key]=process.argv.slice(2);const data=JSON.parse(fs.readFileSync(0,'utf8').trim());
 const checks={media:()=>v.validModerationQueue(data,1,20),policies:()=>v.validMatchPolicies(data),restrictions:()=>v.validRestrictions(data,true),batches:()=>v.validImportBatches(data),pois:()=>v.validPois(data),providers:()=>v.validProviderHealth(data),jobs:()=>v.validOperationsJobs(data),audit:()=>v.validAuditEntries(data,{page:1,limit:10}),history:()=>v.validAttributeHistory(data,id,key)};
 if(!checks[kind]?.()){console.error('Runtime DTO rejected: '+kind);process.exitCode=1;}
}catch{console.error('Runtime DTO parse or validation failed');process.exitCode=1;}
