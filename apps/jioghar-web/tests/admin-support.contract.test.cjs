const test=require('node:test'),assert=require('node:assert/strict');
const {supportCases,filterSupportCases,activeSupportCase,supportPastDue}=require('../projects/staff-web/src/app/features/support-workspace-data.ts');
const {managementActions,sameManagementAction}=require('../projects/staff-web/src/app/features/management-action-contract.ts');
const row={id:'12345678-1234-4321-8123-123456789012',subject:'QA support',category:'General',status:'Open',slaDueAtUtc:'2026-12-30T06:00:00Z',assignedStaffUserId:null,linkedDealId:null};
const staff='12345678-1234-4321-8123-123456789013';const now=Date.parse('2026-12-31T00:00:00Z');
const filters={search:'',status:'',category:'',assignment:'all',deadline:'',sort:'deadline'};
test('support queue accepts known bounded projections only and strips customer private metadata',()=>{
 const valid=supportCases([{...row,raisedByUserId:staff,description:'private'}]);
 assert.deepEqual(valid,[row]);
 for(const invalid of [null,[{...row,id:'x'}],[{...row,status:'Fake'}],[{...row,category:'Fake'}],[{...row,slaDueAtUtc:'tomorrow'}],[{...row,assignedStaffUserId:'x'}],[row,row],Array(101).fill(row)])assert.equal(supportCases(invalid),null);
});
test('support filters combine typed status, category, search, assignee and active SLA with stable sorting',()=>{
 const second={...row,id:staff,subject:'Billing query',category:'PaymentDispute',status:'Assigned',assignedStaffUserId:staff,slaDueAtUtc:'2026-12-31T10:00:00Z'};
 const closed={...row,id:'12345678-1234-4321-8123-123456789014',status:'Resolved',assignedStaffUserId:staff};
 const rows=[second,closed,row];
 assert.deepEqual(filterSupportCases(rows,{...filters,deadline:'overdue'},staff,now),[row]);
 assert.deepEqual(filterSupportCases(rows,{...filters,search:'billing',assignment:'mine',status:'Assigned',category:'PaymentDispute'},staff,now),[second]);
 assert.deepEqual(filterSupportCases(rows,{...filters,assignment:'mine'},undefined,now),[]);
 assert.deepEqual(filterSupportCases(rows,{...filters,assignment:'unassigned'},staff,now),[row]);
 assert.equal(filterSupportCases(rows,{...filters,sort:'latestDeadline'},staff,now)[0].id,second.id);
 assert.ok(activeSupportCase(second));assert.equal(supportPastDue(closed,now),false);
});
test('support commands follow persisted status and reject stale selected case actions',()=>{
 const open=managementActions('support',row);assert.deepEqual(open.map(a=>a.label),['Record escalation note','Assign ticket','Resolve ticket']);
 const assigned={...row,status:'Assigned',assignedStaffUserId:staff};
 assert.equal(managementActions('support',assigned)[1].fields[0].value,staff);
 assert.equal(sameManagementAction(open[1],managementActions('support',assigned)[1]),false);
 assert.deepEqual(managementActions('support',{...row,status:'Resolved'}).map(a=>a.label),['Reopen ticket']);
 assert.deepEqual(managementActions('support',{...row,status:'Closed'}),[]);
 assert.deepEqual(managementActions('support',{...row,id:'invalid'}),[]);
});