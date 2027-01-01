import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { AuthStateService, roleGuard } from 'auth';
import { map } from 'rxjs';
import {launchWorkspaces,promoRoles,finance} from './features/admin-launch-data';

const staffLanding: CanActivateFn = () => {
 const auth=inject(AuthStateService); const router=inject(Router);
 return auth.ensureSession().pipe(map(ready=>{
  if(!ready)return router.createUrlTree(['/auth/sign-in'],{queryParams:{returnUrl:'/home'}});
  if(auth.hasAnyRole(['Administrator','OperationsManager']))return router.createUrlTree(['/dashboard']);
  if(auth.hasAnyRole(['VerificationReviewer']))return router.createUrlTree(['/risk']);
  if(auth.hasAnyRole(['DocumentReviewer']))return router.createUrlTree(['/media-review']);
  if(auth.hasAnyRole(['RelationshipManager']))return router.createUrlTree(['/leads']);
  if(auth.hasAnyRole(['LegalReviewer']))return router.createUrlTree(['/compliance/vault']);
  if(auth.hasAnyRole(['FieldExecutive']))return router.createUrlTree(['/field-agenda']);
  if(auth.hasAnyRole(['FinanceUser']))return router.createUrlTree(['/reports']);
  return router.createUrlTree(['/restricted']);
 }));
};
export const routes: Routes = [
 {path:'',pathMatch:'full',redirectTo:'home'},
 {path:'home',canActivate:[staffLanding],loadComponent:()=>import('./features/restricted.page').then(m=>m.RestrictedPage)},
 {path:'auth/sign-in',loadComponent:()=>import('auth').then(m=>m.SignInPageComponent),data:{returnUrl:'/home',staffPortal:true}},
 {path:'restricted',loadComponent:()=>import('./features/restricted.page').then(m=>m.RestrictedPage)},
 {path:'compliance/vault',canActivate:[roleGuard(['Administrator','OperationsManager','LegalReviewer'])],loadComponent:()=>import('./features/compliance/compliance-vault.page').then(m=>m.ComplianceVaultPage)},
 {path:'compliance',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/compliance/compliance-dashboard.page').then(m=>m.ComplianceDashboardPageComponent)},
 {path:'deals/readiness',canActivate:[roleGuard(['Administrator','OperationsManager','RelationshipManager','LegalReviewer','VerificationReviewer','FinanceUser','FieldExecutive'])],loadComponent:()=>import('ui').then(m=>m.DealReadinessPage)},
 {path:'pipeline',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/operations-workflows.pages').then(m=>m.PipelinePage)},
 {path:'tasks',canActivate:[roleGuard(['Administrator','OperationsManager','RelationshipManager'])],loadComponent:()=>import('./features/operations-workflows.pages').then(m=>m.TeamTasksPage)},
 {path:'visits/dispatch',canActivate:[roleGuard(['OperationsManager','FieldExecutive'])],loadComponent:()=>import('./features/operations-workflows.pages').then(m=>m.VisitDispatchPage)},
 {path:'field/visits/:id',canActivate:[roleGuard(['FieldExecutive'])],loadComponent:()=>import('./features/field-visit-completion.page').then(m=>m.FieldVisitCompletionPage)},
 {path:'custody',canActivate:[roleGuard(['OperationsManager'])],loadComponent:()=>import('./features/operations-workflows.pages').then(m=>m.KeyCustodyPage)},
 {path:'finance/refunds',canActivate:[roleGuard(['Administrator','OperationsManager','FinanceUser'])],loadComponent:()=>import('./features/operations-workflows.pages').then(m=>m.RefundDisputesPage)},
 {path:'field-agenda',canActivate:[roleGuard(['FieldExecutive','OperationsManager'])],loadComponent:()=>import('./features/field-agenda.page').then(m=>m.FieldAgendaPage)},
 {path:'privacy-requests',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/privacy-queue.page').then(m=>m.PrivacyQueuePage)},
 {path:'integration-health',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/admin-operations.pages').then(m=>m.ProviderOperationsPage)},
 {path:'finance/captured',canActivate:[roleGuard(['Administrator','FinanceUser'])],loadComponent:()=>import('./features/captured-payments.page').then(m=>m.CapturedPaymentsPage)},
 {path:'dashboard',canActivate:[roleGuard(['Administrator','OperationsManager','FinanceUser'])],data:{dashboard:true},loadComponent:()=>import('./features/reports.page').then(m=>m.ReportsPage)},
 {path:'reports',canActivate:[roleGuard(['Administrator','OperationsManager','FinanceUser'])],loadComponent:()=>import('./features/reports.page').then(m=>m.ReportsPage)},
 {path:'account/settings',canActivate:[roleGuard(['Administrator','OperationsManager','FinanceUser','VerificationReviewer','RelationshipManager','LegalReviewer','FieldExecutive','DocumentReviewer'])],loadComponent:()=>import('ui').then(m=>m.AccountSettingsPage)},
 {path:'notifications',canActivate:[roleGuard(['Administrator','OperationsManager','FinanceUser','VerificationReviewer','RelationshipManager','LegalReviewer','FieldExecutive','DocumentReviewer'])],loadComponent:()=>import('ui').then(m=>m.NotificationsPage)},
 {path:'moderation',canActivate:[roleGuard(['VerificationReviewer','OperationsManager'])],data:{mode:'moderation'},loadComponent:()=>import('./features/review-workbench.page').then(m=>m.ReviewWorkbenchPage)},
 {path:'reviews/:id',canActivate:[roleGuard(['VerificationReviewer','OperationsManager'])],data:{mode:'history'},loadComponent:()=>import('./features/review-workbench.page').then(m=>m.ReviewWorkbenchPage)},
 {path:'reviews',canActivate:[roleGuard(['VerificationReviewer','OperationsManager'])],data:{mode:'verification'},loadComponent:()=>import('./features/review-workbench.page').then(m=>m.ReviewWorkbenchPage)},
 {path:'trust/appeals',canActivate:[roleGuard(['OperationsManager'])],data:{mode:'appeals'},loadComponent:()=>import('./features/review-workbench.page').then(m=>m.ReviewWorkbenchPage)},
 {path:'trust',canActivate:[roleGuard(['VerificationReviewer','OperationsManager'])],data:{mode:'trust'},loadComponent:()=>import('./features/review-workbench.page').then(m=>m.ReviewWorkbenchPage)},
 {path:'risk',canActivate:[roleGuard(['VerificationReviewer','OperationsManager'])],loadComponent:()=>import('./features/risk/risk-queue.page').then(m=>m.RiskQueuePageComponent)},
 {path:'leads',canActivate:[roleGuard(['RelationshipManager','OperationsManager'])],loadComponent:()=>import('./features/lead-inbox.page').then(m=>m.LeadInboxPage)},
 {path:'support/queue',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/support-queue.page').then(m=>m.SupportQueuePage)},
 {path:'content-review',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/claims-review.page').then(m=>m.ClaimsReviewPage)},
 {path:'admin/users',canActivate:[roleGuard(['Administrator'])],data:{restricted:false},loadComponent:()=>import('./features/governance-workflows.pages').then(m=>m.StaffAccessPage)},
 {path:'admin/restrictions/accounts',canActivate:[roleGuard(['Administrator','OperationsManager'])],data:{restricted:true},loadComponent:()=>import('./features/governance-workflows.pages').then(m=>m.StaffAccessPage)},
 {path:'admin/restrictions',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/admin-governance.pages').then(m=>m.RestrictionRegisterPage)},
 {path:'legal',canActivate:[roleGuard(['LegalReviewer'])],data:{mandates:false},loadComponent:()=>import('./features/governance-workflows.pages').then(m=>m.LegalPreparationPage)},
 {path:'legal/mandates',canActivate:[roleGuard(['LegalReviewer'])],data:{mandates:true},loadComponent:()=>import('./features/governance-workflows.pages').then(m=>m.LegalPreparationPage)},
 {path:'admin/societies',canActivate:[roleGuard(['Administrator'])],data:{directory:'societies'},loadComponent:()=>import('./features/staff-record-directory.page').then(m=>m.StaffRecordDirectoryPage)},
 {path:'configuration/service-zones',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/service-zones.page').then(m=>m.ServiceZonesPage)},
 {path:'configuration/property-attributes',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/attribute-governance.page').then(m=>m.AttributeGovernancePage)},
 {path:'media-review/public',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/discovery-admin.pages').then(m=>m.MediaReviewPage)},
 {path:'media-review',canActivate:[roleGuard(['Administrator','OperationsManager','VerificationReviewer','DocumentReviewer'])],loadComponent:()=>import('./features/admin-operations.pages').then(m=>m.MediaModerationQueuePage)},
 {path:'reports/demand',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/discovery-admin.pages').then(m=>m.DemandInsightsPage)},
 {path:'configuration/match-policies',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/admin-governance.pages').then(m=>m.MatchPoliciesPage)},
 {path:'content/localities',canActivate:[roleGuard(['Administrator','OperationsManager'])],loadComponent:()=>import('./features/admin-governance.pages').then(m=>m.LocalityContentPage)},
 {path:'configuration',canActivate:[roleGuard(['Administrator','OperationsManager'])],data:{page:'masters'},loadComponent:()=>import('./features/governance.page').then(m=>m.GovernancePage)},
 {path:'service-plans',canActivate:[roleGuard(['Administrator','FinanceUser'])],data:{page:'plans'},loadComponent:()=>import('./features/governance.page').then(m=>m.GovernancePage)},
 {path:'audit/legacy',canActivate:[roleGuard(['Administrator','OperationsManager','LegalReviewer'])],data:{page:'audit'},loadComponent:()=>import('./features/governance.page').then(m=>m.GovernancePage)},
 {path:'audit',canActivate:[roleGuard(['Administrator','OperationsManager','LegalReviewer'])],loadComponent:()=>import('./features/admin-operations.pages').then(m=>m.AuditWorkspacePage)},
 {path:'admin/import/history',canActivate:[roleGuard(['Administrator'])],loadComponent:()=>import('./features/admin-governance.pages').then(m=>m.ImportHistoryPage)},
 {path:'admin/import',canActivate:[roleGuard(['Administrator'])],loadComponent:()=>import('./features/authorized-import.page').then(m=>m.AuthorizedImportPage)},
 {path:'specialist-requests',canActivate:[roleGuard(['Administrator','OperationsManager'])],data:{specialist:true},loadComponent:()=>import('./features/support-queue.page').then(m=>m.SupportQueuePage)},
 ...(['properties','deals','loans','invoices','visits','offers','legal','rentals','tasks','identity'] as const).map(directory=>({path:'admin/'+directory,canActivate:[roleGuard(directory==='identity'?['Administrator','OperationsManager','VerificationReviewer']:directory==='invoices'?['Administrator','OperationsManager','FinanceUser']:directory==='legal'?['Administrator','OperationsManager','LegalReviewer']:directory==='tasks'?['Administrator','OperationsManager','RelationshipManager','FieldExecutive','SupportAgent','DocumentReviewer','LegalReviewer','ListingModerator']:directory==='visits'?['Administrator','OperationsManager','RelationshipManager','FieldExecutive']:directory==='offers'||directory==='rentals'?['Administrator','OperationsManager','RelationshipManager']:['Administrator','OperationsManager'])],data:{directory},loadComponent:()=>import('./features/staff-record-directory.page').then(m=>m.StaffRecordDirectoryPage)})),
 ...Object.entries(launchWorkspaces).filter(([mode])=>mode!=='inventory').map(([mode,workspace])=>({path:workspace.path.slice(1),canActivate:[roleGuard(workspace.roles)],data:{mode},loadComponent:()=>import('./features/admin-launch.page').then(m=>m.AdminLaunchPage)})),
 {path:'growth/overview',canActivate:[roleGuard(promoRoles)],data:{mode:'growth'},loadComponent:()=>import('./features/founder-growth.page').then(m=>m.FounderGrowthPage)},
 {path:'growth/conversion',canActivate:[roleGuard(promoRoles)],data:{mode:'conversion'},loadComponent:()=>import('./features/founder-growth.page').then(m=>m.FounderGrowthPage)},
 {path:'growth/contribution',canActivate:[roleGuard(finance)],data:{mode:'contribution'},loadComponent:()=>import('./features/founder-growth.page').then(m=>m.FounderGrowthPage)},
 {path:'**',redirectTo:'home'}
];









