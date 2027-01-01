import { Routes } from '@angular/router';
import { isDevMode } from '@angular/core';
import { authGuard } from 'auth';

export const routes: Routes = [
 {path:'',pathMatch:'full',redirectTo:'discover'},
 {path:'design-preview',canMatch:[()=>isDevMode()],loadComponent:()=>import('./features/discover/discovery-design-preview.page').then(m=>m.DiscoveryDesignPreview)},
 {path:'discover/ideal-home',data:{publicMatch:true},loadComponent:()=>import('./features/discover/buyer-requirement.page').then(m=>m.BuyerRequirementPage)},
 {path:'discover',loadComponent:()=>import('./features/discover/premium-discover.page').then(m=>m.PremiumDiscoverPage)},
 {path:'search',loadComponent:()=>import('./features/discover/discover.page').then(m=>m.DiscoverPageComponent)},
 {path:'property/:id',loadComponent:()=>import('./features/discover/property.page').then(m=>m.PropertyPageComponent)},
 {path:'auth/sign-in',loadComponent:()=>import('./features/auth/sign-in.page').then(m=>m.SignInPageComponent)},
 {path:'notifications',canActivate:[authGuard],loadComponent:()=>import('ui').then(m=>m.NotificationsPage)},
 {path:'support',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/support.page').then(m=>m.SupportPage)},
 {path:'shared-shortlists',canActivate:[authGuard],loadComponent:()=>import('./features/discover/shared-shortlists.page').then(m=>m.SharedShortlistsPage)},
 {path:'saved',canActivate:[authGuard],loadComponent:()=>import('./features/discover/saved.page').then(m=>m.SavedHomesPage)},
 {path:'buyer/search-alerts',canActivate:[authGuard],loadComponent:()=>import('./features/discover/search-alerts.page').then(m=>m.SearchAlertsPage)},
 {path:'buyer/requirements',canActivate:[authGuard],loadComponent:()=>import('./features/discover/buyer-requirement.page').then(m=>m.BuyerRequirementPage)},
 {path:'owner/intakes',canActivate:[authGuard],data:{mode:'owner'},loadComponent:()=>import('./features/workspace/customer-acquisition.page').then(m=>m.CustomerAcquisitionPage)},
 {path:'buyer/sourcing',canActivate:[authGuard],data:{mode:'buyer'},loadComponent:()=>import('./features/workspace/customer-acquisition.page').then(m=>m.CustomerAcquisitionPage)},
 {path:'owner/demand-board',loadComponent:()=>import('./features/owner/demand-board.page').then(m=>m.DemandBoardPage)},
 {path:'owner/start',loadComponent:()=>import('./features/owner/owner-start.page').then(m=>m.OwnerStartPage)},
 {path:'visits/:id',canActivate:[authGuard],data:{kind:'visit'},loadComponent:()=>import('./features/workspace/owned-record.page').then(m=>m.OwnedRecordPage)},
 {path:'billing/invoices/:id/payment-status',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/payment-status.page').then(m=>m.PaymentStatusPage)},
 {path:'billing/invoices/:id',canActivate:[authGuard],data:{kind:'invoice'},loadComponent:()=>import('./features/workspace/owned-record.page').then(m=>m.OwnedRecordPage)},
 {path:'owner/properties/:id/insights',canActivate:[authGuard],loadComponent:()=>import('./features/owner/listing-insights.page').then(m=>m.ListingInsightsPage)},
 {path:'owner/properties/:id/history',canActivate:[authGuard],loadComponent:()=>import('./features/owner/listing-history.page').then(m=>m.ListingHistoryPage)},
 {path:'owner/properties/:id/visits',canActivate:[authGuard],loadComponent:()=>import('./features/owner/owner-visits.page').then(m=>m.OwnerVisitsPage)},
 {path:'owner/properties/:id/documents',canActivate:[authGuard],data:{kind:'listing'},loadComponent:()=>import('./features/workspace/case-documents.page').then(m=>m.CaseDocumentsPage)},
 {path:'owner/properties/:id/resume',canActivate:[authGuard],loadComponent:()=>import('./features/owner/resume-draft.page').then(m=>m.ResumeDraftPage)},
 {path:'owner/properties/:id',canActivate:[authGuard],data:{kind:'listing'},loadComponent:()=>import('./features/workspace/owned-record.page').then(m=>m.OwnedRecordPage)},
 {path:'offers',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/offers.page').then(m=>m.OffersPage)},
 {path:'visits',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/customer-workspace.pages').then(m=>m.VisitsPage)},
 {path:'documents/uploads',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/document-recovery.page').then(m=>m.DocumentRecoveryPage)},
 {path:'documents/grants/:id',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/document-grant.page').then(m=>m.DocumentGrantPage)},
 {path:'deals/readiness',canActivate:[authGuard],loadComponent:()=>import('ui').then(m=>m.DealReadinessPage)},
 {path:'deals',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/my-deals.page').then(m=>m.MyDealsPage)},
 {path:'deals/:id/documents',canActivate:[authGuard],data:{kind:'deal'},loadComponent:()=>import('./features/workspace/case-documents.page').then(m=>m.CaseDocumentsPage)},
 {path:'deals/:id/closing',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/closing.page').then(m=>m.ClosingPage)},
 {path:'deals/:id',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/deal-record.page').then(m=>m.DealRecordPage)},
 {path:'transaction-history',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/transaction-history.page').then(m=>m.TransactionHistoryPage)},
 {path:'workspace',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/customer-workspace.pages').then(m=>m.WorkspacePage)},
 {path:'account/settings',canActivate:[authGuard],loadComponent:()=>import('ui').then(m=>m.AccountSettingsPage)},
 {path:'account/profile',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/account-profile.page').then(m=>m.AccountProfilePage)},
 {path:'owner/overview',redirectTo:'owner/properties',pathMatch:'full'},
 {path:'owner/properties',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/customer-workspace.pages').then(m=>m.OwnerPropertiesPage)},
 {path:'owner/list-property',canActivate:[authGuard],loadComponent:()=>import('./features/owner/list-property.page').then(m=>m.ListPropertyPageComponent)},
 {path:'loans/planning',canActivate:[authGuard],loadComponent:()=>import('./features/loans/lender-planning.page').then(m=>m.LenderPlanningPage)},
 {path:'post-possession/utilities',canActivate:[authGuard],loadComponent:()=>import('./features/workspace/utility-guide.page').then(m=>m.UtilityGuidePage)},
 {path:'loans/eligibility',loadComponent:()=>import('./features/loans/loan-eligibility.page').then(m=>m.LoanEligibilityPageComponent)},
 {path:'owner/confirmation',canActivate:[authGuard],data:{mode:'representative'},loadComponent:()=>import('./features/workspace/customer-assistance.page').then(m=>m.CustomerAssistancePage)},
 {path:'account/access',canActivate:[authGuard],data:{mode:'account'},loadComponent:()=>import('./features/workspace/customer-assistance.page').then(m=>m.CustomerAssistancePage)},
 {path:'custody-support',canActivate:[authGuard],data:{mode:'custody'},loadComponent:()=>import('./features/workspace/customer-assistance.page').then(m=>m.CustomerAssistancePage)},
 {path:'specialist-services',canActivate:[authGuard],data:{mode:'specialist'},loadComponent:()=>import('./features/workspace/customer-assistance.page').then(m=>m.CustomerAssistancePage)},
 {path:'loans/tracker',canActivate:[authGuard],data:{mode:'loan'},loadComponent:()=>import('./features/workspace/customer-assistance.page').then(m=>m.CustomerAssistancePage)},
 {path:'**',redirectTo:'discover'}
];












