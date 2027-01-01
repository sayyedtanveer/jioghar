import type {OfferDetail} from './offer-detail';
import type {ApprovedMedia,PublishedAttribute} from './smartDiscovery';
import { getValidAccessToken, MobileAuthTokenResponse, invalidateMobileAccess } from '../auth/mobileAuth';
import { JIOGHAR_API_BASE_URL } from '../platform/config';

export interface ServiceZoneDto {
  id: string; code: string; name: string; city: string; isEnabled: boolean;
  openHourIst: number; closeHourIst: number; pincodes: string[];
}
export interface ComplianceStatusResponse {
  canAcceptPaidTransactions: boolean;
  blockingReasons: string[];
  items: Array<{ id: string; kind: string; legalEntityName: string; registrationNumber: string | null; status: string }>;
}
export interface PublicListingSummaryDto {
  propertyId?:string;
  listingId: string; transactionType: string; category: string; locality: string; pincode: string;
  headline: string; askingAmountPaise: number; areaValue: number; areaBasis: string; areaUnit: string;
  approxLatitude: number; approxLongitude: number; status: string;
}

export interface ListingDetailResponse extends Omit<PublicListingSummaryDto, 'listingId'> {
  id: string;
  propertyId: string;
  draftStep: number | null;
}

export interface OwnerDraftProgress {
  draftStep: number;
  areaValue: number;
  areaBasis: string;
  areaUnit: string;
}

export interface OwnerListingDto {
  id: string; propertyId: string; buildingOrSocietyName: string; locality: string; pincode: string;
  transactionType: string; headline: string; askingAmountPaise: number; status: string;
  ownerApprovedCurrentRevision: boolean; version: number;
}
export interface OfferSummaryDto {
  buyerUserId?:string;propertyId?:string;
  id: string;
  listingId: string;
  revisionNumber: number;
  amountPaise: number;
  expiresAtUtc: string;
  status: string;
}

export interface VisitDto { id: string; listingId: string; slotStartUtc: string; slotEndUtc: string; status: string }
export interface DocumentGrantMetadataDto {grantId:string;id:string;documentCode:string;versionNumber:number;status:string;purpose:string;expiresAtUtc:string;deliveryTokenValidSeconds:number}
export interface DealSummaryDto {id:string;caseReference:string;propertyId:string;listingId:string;agreedAmountPaise:number;stage:string;handoverChecklistSigned:boolean;societyTransferCompletedOrAcknowledged:boolean;nextAction:string}
export interface InvoiceDto { id: string; invoiceNumber: string; dealId: string; totalAmountPaise: number; status: string; issuedAtUtc: string }
export interface NotificationDto {id:string;title:string;body:string;deepLinkRoute:string|null;isRead:boolean;createdAt:string}
export interface SupportTicketDto {id:string;subject:string;category:string;status:string;slaDueAtUtc:string}
export interface AppPolicyDto {minSupportedWebVersion:string;minSupportedMobileVersion:string;latestApiVersion:string;maintenanceMode:boolean}
export interface ComparableListingDto {id:string;transactionType:string;category:string;locality:string;pincode:string;headline:string;askingAmountPaise:number;securityDepositPaise:number|null;monthlyMaintenancePaise:number|null;areaValue:number;areaBasis:string;areaUnit:string}
export class ApiError extends Error {
  constructor(readonly status: number, message: string, readonly problemCode?: string) { super(message); this.name = 'ApiError'; }
}

export async function apiFetch<T>(path: string, init?: RequestInit, authenticated = false): Promise<T> {
  const token = authenticated ? await getValidAccessToken() : null;
  if (authenticated && !token) throw new ApiError(401, 'Sign in to continue.');
  const headers = new Headers(init?.headers);
  if (!(init?.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', 'Bearer ' + token);
  const res = await fetch(JIOGHAR_API_BASE_URL + path, { ...init, headers });
  if (!res.ok) {
    if (authenticated && res.status === 401 && token) invalidateMobileAccess(token);
    const problem = await res.json().catch(() => null);
    const fallback = res.status === 401 ? 'Your session is unavailable. Sign in again.' :
      res.status === 403 ? 'You do not have access to this item.' : 'Request failed (' + res.status + ').';
    const code=typeof problem?.detail==='string'&&/^[A-Z][A-Z0-9_]{2,80}$/.test(problem.detail)?problem.detail:undefined;
    throw new ApiError(res.status, fallback, code);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

function fetchListingDetail(id: string, authenticated: boolean): Promise<ListingDetailResponse> {
  return apiFetch<ListingDetailResponse>('/api/v1/listings/' + encodeURIComponent(id), {
    headers: { 'Cache-Control': 'no-cache, no-store' }
  }, authenticated);
}

export interface SmartMatchCriterion {key:'pet_friendly'|'smoke_free'|'has_lift'|'parking_car'|'furnishing'|'ev_charging'|'step_free_access'|'has_ramp'|'power_backup'|'max_lock_in'|'min_lease'|'min_bathrooms'|'min_balconies'|'arrangement'|'floor_preference';importance:1|2;desiredString?:string;minNumeric?:number;maxNumeric?:number;desiredBool?:boolean;weight:number}

export interface RequirementProfileRequest {
  name:string;transactionType:1|2;localities:string[];minBudgetPaise:number|null;maxBudgetPaise:number|null;minAreaSqFt:number|null;minBedrooms:number|null;criteria:SmartMatchCriterion[];alertsEnabled:boolean;alertChannel:string;alertFrequency:string;consentRecorded:boolean;
}
export interface RequirementProfileRecord {
  id:string;userId:string;name:string;transactionType:1|2|'Sale'|'Rent';localitiesJson:string;criteriaJson:string;
  minBudgetPaise:number|null;maxBudgetPaise:number|null;minAreaSqFt:number|null;minBedrooms:number|null;
  alertsEnabled:boolean;alertChannel:string;alertFrequency:string;consentRecorded:boolean;version:number;
}
export interface SmartMatchRequest {transactionType:1|2;localities:string[];maxBudgetPaise:number;minBedrooms:number|null;criteria:SmartMatchCriterion[];includeNeedsConfirmation:boolean}
export interface SmartMatchResponse {policyVersion:number;minCoveragePercent:number;results:{id:string;headline:string;locality:string;askingAmountPaise:number;matchScorePercent:number|null;coveragePercent:number|null;scoreStatus:'Scored'|'NoSoftPreferences'|'InsufficientInformation';policyVersion:number;matchedReasons:string[];unmatchedReasons:string[];unknownFacts:string[]}[];needsConfirmation:{id:string;headline:string;unknownFacts:string[]}[];explicitRelaxationSuggestions:string[]}
export const jiogharMobileApi = {
  publicDemandBoard:()=>apiFetch<unknown>('/api/v1/reporting/demand/board?minCellSize=5',{headers:{'Cache-Control':'no-store'},cache:'no-store',credentials:'omit'}),
  createOwnerIntake:(payload:import('./customer-acquisition').OwnerIntakeRequest,key:string)=>apiFetch<unknown>('/api/v1/crm/owner-intakes',{method:'POST',headers:{'Idempotency-Key':key},body:JSON.stringify(payload)},true),
  myOwnerIntakes:()=>apiFetch<unknown>('/api/v1/crm/owner-intakes/my',{headers:{'Cache-Control':'no-store'}},true),
  mySourcingCases:()=>apiFetch<unknown>('/api/v1/crm/sourcing-cases/my',{headers:{'Cache-Control':'no-store'}},true),
  createSourcingCase:(payload:import('./customer-acquisition').SourcingRequest,key:string)=>apiFetch<unknown>('/api/v1/crm/sourcing-cases',{method:'POST',headers:{'Idempotency-Key':key},body:JSON.stringify(payload)},true),
  withdrawSourcingCase:(id:string,reason:string)=>apiFetch<unknown>('/api/v1/crm/sourcing-cases/'+encodeURIComponent(id)+'/close',{method:'POST',body:JSON.stringify({status:11,reason})},true),

  advancedSearch:(query:Record<string,string>)=>apiFetch<unknown>('/api/v1/catalogue/search/advanced?'+new URLSearchParams(query).toString()),
  attributeDefinitions:(intent:'Sale'|'Rent',lang:'en'|'hi-latn'|'mr'='en')=>apiFetch<PublishedAttribute[]>('/api/v1/catalogue/attribute-definitions?intent='+(intent==='Sale'?'Buy':intent)+'&lang='+lang),
  accountLanguage:()=>apiFetch<unknown>('/api/v1/identity/language',{headers:{'Cache-Control':'no-store'}},true),
  updateAccountLanguage:(preferredLanguage:'en'|'hi-latn'|'mr')=>apiFetch<unknown>('/api/v1/identity/language',{method:'PUT',body:JSON.stringify({preferredLanguage})},true),
  localizedCatalogue:(lang:'en'|'hi-latn'|'mr')=>apiFetch<unknown>('/api/v1/configuration/localization/catalogue?lang='+lang),
  approvedMedia:(id:string)=>apiFetch<ApprovedMedia[]>('/api/v1/catalogue/listings/'+encodeURIComponent(id)+'/media',{headers:{'Cache-Control':'no-store'},cache:'no-store',credentials:'omit'}),
  publicMediaUrl:(id:string)=>JIOGHAR_API_BASE_URL+'/api/v1/media/'+encodeURIComponent(id)+'/download',
  publicListingRevision:async(id:string)=>{const r=await fetchListingDetail(id,false) as ListingDetailResponse & {version?:number};if(r.id!==id||r.status!=='Published'||typeof r.version!=='number'||!Number.isSafeInteger(r.version)||r.version<1)throw Error('Published revision unavailable');return r.version;},
  publicTourMetadata:(id:string)=>apiFetch<unknown>('/api/v1/catalogue/listings/'+encodeURIComponent(id)+'/tour',{headers:{'Cache-Control':'no-store'},cache:'no-store',credentials:'omit'}),
 publicFloorPlanMetadata:(id:string)=>apiFetch<unknown>('/api/v1/catalogue/listings/'+encodeURIComponent(id)+'/floor-plan'),
  smartMatches:(payload:SmartMatchRequest)=>apiFetch<SmartMatchResponse>('/api/v1/catalogue/matches',{method:'POST',body:JSON.stringify(payload)}),
 uploadListingMedia:(id:string,version:number,body:FormData)=>apiFetch<{id:string;mediaKind:string;sortOrder:number;isCover:boolean}>('/api/v1/listings/'+encodeURIComponent(id)+'/media',{method:'POST',headers:{'If-Match':'"'+String(version)+'"'},body},true),
 listingMedia:(id:string)=>apiFetch<{id:string;mediaKind:string;caption:string|null;sortOrder:number;isCover:boolean}[]>('/api/v1/listings/'+encodeURIComponent(id)+'/media',undefined,true),

  visitSlots:(id:string)=>apiFetch<VisitSlotDto[]>('/api/v1/visits/slots/'+encodeURIComponent(id)),
  requestVisit:(request:VisitRequestDto)=>apiFetch<CreatedRecordDto>('/api/v1/visits',{method:'POST',body:JSON.stringify(request)},true),
  rescheduleVisit:(id:string,request:VisitSlotDto)=>apiFetch<void>('/api/v1/visits/'+encodeURIComponent(id)+'/reschedule',{method:'POST',body:JSON.stringify(request)},true),
  cancelVisit:(id:string,reason:string)=>apiFetch<void>('/api/v1/visits/'+encodeURIComponent(id)+'/cancel',{method:'POST',body:JSON.stringify({reason})},true),
  submitOffer:(request:SubmitOfferDto)=>apiFetch<CreatedRecordDto>('/api/v1/offers',{method:'POST',body:JSON.stringify(request)},true),
  withdrawOffer:(id:string)=>apiFetch<void>('/api/v1/offers/'+encodeURIComponent(id)+'/withdraw',{method:'POST'},true),
  rejectOffer:(id:string)=>apiFetch<void>('/api/v1/offers/'+encodeURIComponent(id)+'/reject',{method:'POST'},true),
  acceptOffer:(id:string,revision:number)=>apiFetch<OfferDecisionDto>('/api/v1/offers/'+encodeURIComponent(id)+'/accept?expectedRevision='+encodeURIComponent(String(revision)),{method:'POST'},true),
  counterOffer:(id:string,amountPaise:number,expiresAtUtc:string)=>apiFetch<CreatedRecordDto>('/api/v1/offers/'+encodeURIComponent(id)+'/counter',{method:'POST',body:JSON.stringify({amountPaise,expiresAtUtc})},true),
  listingCorrections:(id:string)=>apiFetch<ListingRevisionDto[]>('/api/v1/listings/'+encodeURIComponent(id)+'/corrections',undefined,true),
  ownerListingAction:(id:string,version:number,action:'owner-approve'|'submit')=>apiFetch<void>('/api/v1/listings/'+encodeURIComponent(id)+'/'+action,{method:'POST',headers:{'If-Match':'"'+String(version)+'"'}},true),
  uploadCaseDocument:(body:FormData)=>apiFetch<CaseUploadDto>('/api/v1/documents/upload',{method:'POST',body},true),

  myDocuments:()=>apiFetch<MyDocumentVersionDto[]>('/api/v1/documents/my',undefined,true),
  replaceDocument:(id:string,body:FormData)=>apiFetch<DocumentReplacementDto>('/api/v1/documents/'+encodeURIComponent(id)+'/replace',{method:'POST',body},true),
  submitRiskAppeal:(id:string,reason:string)=>apiFetch<void>('/api/v1/risk/'+encodeURIComponent(id)+'/appeal',{method:'POST',body:JSON.stringify({reason})},true),
  getServiceZones: () => apiFetch<ServiceZoneDto[]>('/api/v1/configuration/service-zones?onlyEnabled=true'),
  getComplianceStatus: () => apiFetch<ComplianceStatusResponse>('/api/v1/company/compliance/status'),
  challengeOtp: (mobileOrEmail: string) =>
    apiFetch<{ challengeId: string; maskedTarget: string; expiresAtUtc: string; devOnlyOtpHint?: string }>('/api/v1/auth/otp/challenge', {
      method: 'POST', body: JSON.stringify({ mobileOrEmail, channel: mobileOrEmail.includes('@') ? 'email' : 'sms' })
    }),
  verifyMobileOtp: (payload: { challengeId: string; code: string; fullName?: string; adultDeclared: boolean }) =>
    apiFetch<MobileAuthTokenResponse>('/api/v1/auth/mobile/otp/verify', {
      method: 'POST', body: JSON.stringify({ ...payload, deviceLabel: 'expo-mobile' })
    }),
  searchListings: (transactionType: number | undefined, locality: string, pincode: string) => {
    const query = new URLSearchParams();
    if (transactionType !== undefined) query.set('transactionType', String(transactionType));
    if (locality.trim()) query.set('locality', locality.trim());
    if (pincode.trim()) query.set('pincode', pincode.trim());
    return apiFetch<PublicListingSummaryDto[]>('/api/v1/listings/search?' + query.toString());
  },
  publicListing: async (requestedId: string): Promise<PublicListingSummaryDto | null> => {
    try {
      const response = await fetchListingDetail(requestedId, false);
      const { id, status } = response;
      if (id.toLowerCase() !== requestedId.toLowerCase() || status !== 'Published') return null;
      const { transactionType, category, locality, pincode, headline, askingAmountPaise,
        areaValue, areaBasis, areaUnit, approxLatitude, approxLongitude } = response;
      return { listingId: id, ...(response.propertyId?{propertyId:response.propertyId}:{}), status, transactionType, category, locality, pincode, headline,
        askingAmountPaise, areaValue, areaBasis, areaUnit, approxLatitude, approxLongitude };
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
  ownerDraftProgress: async (listing: OwnerListingDto): Promise<OwnerDraftProgress | null> => {
    const response = await fetchListingDetail(listing.id, true);
    const { id, propertyId, draftStep, areaValue, areaBasis, areaUnit } = response;
    if (id !== listing.id || propertyId !== listing.propertyId ||
        !Number.isInteger(draftStep) || draftStep === null || draftStep < 1 || draftStep > 10) return null;
    return { draftStep, areaValue, areaBasis, areaUnit };
  },
  ownerDraftSnapshot:(id:string)=>apiFetch<OwnerDraftSnapshotDto>('/api/v1/listings/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-cache, no-store'}},true),
  updateListingDraft:(id:string,version:number,request:UpdateListingDraftRequest)=>apiFetch<UpdateListingDraftResult>('/api/v1/listings/'+encodeURIComponent(id)+'/draft',{method:'PUT',headers:{'If-Match':'"'+String(version)+'"'},body:JSON.stringify(request)},true),
  caseChecklist:(id:string)=>apiFetch<ChecklistRequirementDto[]>('/api/v1/documents/checklist/'+encodeURIComponent(id),undefined,true),
  documentGate:(id:string,gate:DocumentGate)=>apiFetch<DocumentGateResultDto>('/api/v1/documents/gates/'+encodeURIComponent(id)+'?gate='+encodeURIComponent(gate),undefined,true),
  myListings: () => apiFetch<OwnerListingDto[]>('/api/v1/listings/my', undefined, true),
  ownerListingInsights:(id:string)=>apiFetch<unknown>('/api/v1/reporting/owner-listings/'+encodeURIComponent(id)+'/insights',{headers:{'Cache-Control':'no-store'}},true),
  searchAlerts:()=>apiFetch<unknown>('/api/v1/communications/search-alerts',{headers:{'Cache-Control':'no-store'}},true),
  upsertSearchAlert:(payload:{requirementProfileId:string;channel:string;frequency:string;isEnabled:boolean;quietStartHourIst:number;quietEndHourIst:number})=>apiFetch<unknown>('/api/v1/communications/search-alerts',{method:'PUT',body:JSON.stringify(payload)},true),
  offerDetail:(id:string)=>apiFetch<OfferDetail>('/api/v1/offers/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-cache, no-store'}},true),
  myOffers: () => apiFetch<OfferSummaryDto[]>('/api/v1/offers/my', {
    headers: { 'Cache-Control': 'no-cache, no-store' }
  }, true),
  listingRevisions:(id:string)=>apiFetch<ListingRevisionDto[]>('/api/v1/listings/'+encodeURIComponent(id)+'/revisions',undefined,true),
  ownerVisits:(id:string)=>apiFetch<OwnerVisitSummaryDto[]>('/api/v1/visits/listing/'+encodeURIComponent(id),undefined,true),
  myVisits: () => apiFetch<VisitDto[]>('/api/v1/visits/my', undefined, true),
  documentGrantMetadata:(id:string)=>apiFetch<DocumentGrantMetadataDto>('/api/v1/documents/grants/'+encodeURIComponent(id)+'/view',{headers:{'Cache-Control':'no-cache, no-store'}},true),
  myDeals:()=>apiFetch<DealListItemDto[]>('/api/v1/deals/my',undefined,true),
  dealWorkspace:(id:string)=>apiFetch<DealWorkspaceDto>('/api/v1/deals/'+encodeURIComponent(id)+'/workspace',undefined,true),
  myEnquiries:()=>apiFetch<MyEnquiryDto[]>('/api/v1/crm/leads/my',undefined,true),
  myIdentityCases:()=>apiFetch<IdentityCaseStatusDto[]>('/api/v1/verification/identity/my',undefined,true),
  myQuotes:()=>apiFetch<MyQuoteDto[]>('/api/v1/billing/quotes/my',undefined,true),
  dealRecord:(id:string)=>apiFetch<DealSummaryDto>('/api/v1/deals/'+encodeURIComponent(id),undefined,true),
  myInvoices: () => apiFetch<InvoiceDto[]>('/api/v1/billing/invoices/my', undefined, true),
  invoiceReceipt:(id:string)=>apiFetch<InvoiceReceiptDto>('/api/v1/billing/invoices/'+encodeURIComponent(id)+'/receipt',undefined,true),
  notificationPreferences:()=>apiFetch<NotificationPreferencesDto>('/api/v1/notifications/preferences',undefined,true),
  updateNotificationPreferences:(request:NotificationPreferencesDto)=>apiFetch<void>('/api/v1/notifications/preferences',{method:'PUT',body:JSON.stringify(request)},true),
  updateProfile:(request:ProfileUpdateRequest)=>apiFetch<void>('/api/v1/identity/profile',{method:'PUT',body:JSON.stringify(request)},true),
  societyChecklist:(id:string)=>apiFetch<SocietyTransferItemDto[]>('/api/v1/society/transfer/'+encodeURIComponent(id)+'/checklist',undefined,true),
  societyTransferStatus:(id:string)=>apiFetch<SocietyTransferStatusDto>('/api/v1/society/transfer/'+encodeURIComponent(id)+'/status',undefined,true),
  completionSummary:(id:string)=>apiFetch<CompletionSummaryDto>('/api/v1/post-possession/completion/'+encodeURIComponent(id),undefined,true),
  loanApplications:(id:string)=>apiFetch<LoanApplicationDto[]>('/api/v1/loan/applications/'+encodeURIComponent(id),undefined,true),
  notifications: () => apiFetch<NotificationDto[]>('/api/v1/notifications',undefined,true),
  markNotificationRead: (id:string) => apiFetch<void>('/api/v1/notifications/'+encodeURIComponent(id)+'/read',{method:'POST'},true),
  supportTicketDetail:(id:string)=>apiFetch<unknown>('/api/v1/support/tickets/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-store'}},true),
  mySupportTickets: () => apiFetch<SupportTicketDto[]>('/api/v1/support/tickets/my',undefined,true),
  createSupportTicket:(category:number,subject:string,description:string)=>apiFetch<{id:string;status:string;slaDueAtUtc:string}>('/api/v1/support/tickets',{method:'POST',body:JSON.stringify({linkedDealId:null,category,subject,description})},true),
  appPolicy:()=>apiFetch<AppPolicyDto>('/api/v1/system/app-policy'),
  compareListings:(ids:readonly string[])=>{const query=new URLSearchParams();ids.forEach(id=>query.append('ids',id));return apiFetch<ComparableListingDto[]>('/api/v1/catalogue/compare?'+query.toString());},
  lenders:()=>apiFetch<LenderDto[]>('/api/v1/loan/lenders'),
  lenderChecklist:(id:string)=>apiFetch<LenderChecklistDto>('/api/v1/loan/checklist/'+encodeURIComponent(id),undefined,true),
  utilityGuide:()=>apiFetch<UtilityGuideDto>('/api/v1/post-possession/utility-guide',undefined,true),
  shortlists:()=>apiFetch<unknown>('/api/v1/catalogue/shortlists',{headers:{'Cache-Control':'no-store'}},true),
  shortlist:(id:string)=>apiFetch<unknown>('/api/v1/catalogue/shortlists/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-store'}},true),
  createShortlist:(name:string)=>apiFetch<unknown>('/api/v1/catalogue/shortlists',{method:'POST',body:JSON.stringify({name})},true),
  addShortlistItem:(id:string,listingId:string)=>apiFetch<unknown>('/api/v1/catalogue/shortlists/'+encodeURIComponent(id)+'/items',{method:'POST',body:JSON.stringify({listingId})},true),
  removeShortlistItem:(id:string,listingId:string)=>apiFetch<void>('/api/v1/catalogue/shortlists/'+encodeURIComponent(id)+'/items/'+encodeURIComponent(listingId),{method:'DELETE'},true),
  postShortlistComment:(id:string,listingId:string,body:string)=>apiFetch<unknown>('/api/v1/catalogue/shortlists/'+encodeURIComponent(id)+'/comments',{method:'POST',body:JSON.stringify({listingId,body})},true),
  revokeShortlistMember:(id:string,memberId:string)=>apiFetch<void>('/api/v1/catalogue/shortlists/'+encodeURIComponent(id)+'/members/'+encodeURIComponent(memberId),{method:'DELETE'},true),
  suggestVisitPlan:(payload:{listingIds:string[];preferredDate:string;bufferMinutes:number})=>apiFetch<unknown>('/api/v1/visits/plans',{method:'POST',body:JSON.stringify(payload)},true),
  favorites:()=>apiFetch<SavedFavoriteDto[]>('/api/v1/catalogue/favorites',undefined,true),
  saveFavorite:(id:string)=>apiFetch<void>('/api/v1/catalogue/favorites/'+encodeURIComponent(id),{method:'POST'},true),
  removeFavorite:(id:string)=>apiFetch<void>('/api/v1/catalogue/favorites/'+encodeURIComponent(id),{method:'DELETE'},true),
  saveRequirement:(payload:BuyerRequirementRequest)=>apiFetch<{id:string}>('/api/v1/catalogue/requirements',{method:'POST',body:JSON.stringify(payload)},true),
  requirementProfiles:()=>apiFetch<RequirementProfileRecord[]>('/api/v1/catalogue/requirement-profiles',{headers:{'Cache-Control':'no-store'}},true),
  createRequirementProfile:(payload:RequirementProfileRequest)=>apiFetch<RequirementProfileRecord>('/api/v1/catalogue/requirement-profiles',{method:'POST',body:JSON.stringify(payload)},true),
  requirementProfile:(id:string)=>apiFetch<RequirementProfileRecord>('/api/v1/catalogue/requirement-profiles/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-store'}},true),
  updateRequirementProfile:(id:string,version:number,payload:RequirementProfileRequest)=>apiFetch<RequirementProfileRecord>('/api/v1/catalogue/requirement-profiles/'+encodeURIComponent(id),{method:'PUT',headers:{'If-Match':`"v${version}"`},body:JSON.stringify(payload)},true),
  deleteRequirementProfile:(id:string,version:number)=>apiFetch<void>('/api/v1/catalogue/requirement-profiles/'+encodeURIComponent(id),{method:'DELETE',headers:{'If-Match':`"v${version}"`}},true),
  smartMatchesForProfile:(profileId:string)=>apiFetch<SmartMatchResponse>('/api/v1/catalogue/matches',{method:'POST',body:JSON.stringify({profileId,includeNeedsConfirmation:true})},true),
  myRequirements: () => apiFetch<BuyerRequirementRecord[]>('/api/v1/catalogue/requirements', {
    headers: { 'Cache-Control': 'no-cache, no-store' }
  }, true),
  profile:()=>apiFetch<AccountProfileDto>('/api/v1/identity/profile',undefined,true),
  requestDeletion:(reason:string)=>apiFetch<DeletionRequestResult>('/api/v1/identity/deletion-request',{method:'POST',body:JSON.stringify({reason})},true),
  representativeCapacity:()=>apiFetch<RepresentativeCapacityDto>('/api/v1/representative/capacity',undefined,true),
  createEnquiry: (listingId: string, intendedTimeline: string) =>
    apiFetch<{ id: string; status: string; deduplicated: boolean }>('/api/v1/crm/leads', {
      method: 'POST', body: JSON.stringify({ listingId, intendedTimeline })
    }, true)
};


export interface CreateListingDraftRequest {
 transactionType:number; buildingOrSocietyName:string; locality:string; pincode:string; privateUnitNumber:string;
 category:number; areaValue:number; areaBasis:number; areaUnit:number; approxLatitude:number; approxLongitude:number;
 headline:string; askingAmountPaise:number; securityDepositPaise:number|null; monthlyMaintenancePaise:number|null;
}




export interface LenderDto {lenderId:string;name:string;indicativeRatePercent:number;processingFeeNote:string;effectiveFrom:string;expiresOn:string;referralFeeDisclosed:boolean;referralDisclosureText:string}
export interface LenderChecklistDto {lenderId:string;items:{code:string;title:string;required:boolean}[]}
export interface UtilityGuideDto {city:string;utilities:{service:string;providers:string;action:string}[]}

export interface SavedFavoriteDto {listingId:string;savedAtUtc:string}
export interface BuyerRequirementRequest {transactionType:1|2;preferredLocality:string;maxBudgetPaise:number;minBedrooms:number}
export interface BuyerRequirementRecord extends Omit<BuyerRequirementRequest, 'transactionType'> {
  id: string;
  transactionType: 'Sale' | 'Rent';
}
export interface AccountProfileDto {id:string;fullName:string;maskedMobile:string;preferredLanguage:string;status:string;roles:string[];consents:{purpose:string;policyVersion:string;granted:boolean;recordedAtUtc:string}[]}
export interface DeletionRequestResult {id:string;status:string;dueAtUtc:string}
export interface RepresentativeCapacityDto {userId:string;activeRepresentedProperties:number;defaultLimit:number;requiresManualReview:boolean}
export interface DealListItemDto extends Omit<DealSummaryDto,'nextAction'> {}
export interface DealWorkspaceDto {
  nextAction?:string;gates?:WorkspaceGateDto[];requiredDocuments?:Omit<ChecklistRequirementDto,"notApplicableReason">[];
  deal: Pick<DealSummaryDto,'id'|'caseReference'|'stage'|'agreedAmountPaise'|'handoverChecklistSigned'|'societyTransferCompletedOrAcknowledged'>;
  legalReviewCases: {id:string;conclusion:string;reviewedAtUtc:string|null}[];
  agreementVersions: {id:string;revisionNumber:number;templateCode:string;ownerApproved:boolean;counterpartyApproved:boolean}[];
  externalFundsRecords: {id:string;milestoneKind:string|number;amountPaise:number;status:string}[];
  handoverRecords: {id:string;possessionDate:string}[];
  rentalRenewals: {id:string;renewalSequence:number;newMonthlyRentPaise:number}[];
}
export interface MyEnquiryDto {id:string;listingId:string;status:string;intendedTimeline:string;assignedRmUserId:string|null;createdAt:string}
export interface MyQuoteDto {id:string;listingId:string;baseFeePaise:number;taxPaise:number;status:string;expiresAtUtc:string}



export interface IdentityCaseStatusDto {id:string;status:string;reviewedAtUtc:string|null}
export interface NotificationPreferencesDto {smsEnabled:boolean;emailEnabled:boolean;pushEnabled:boolean}
export interface ProfileUpdateRequest {fullName:string;preferredLanguage:string}
export interface SocietyTransferStatusDto {id:string;societyTransferCompletedOrAcknowledged:boolean;stage:string}
export interface CompletionSummaryDto {documentCode:string;isOfficialTitleCertificate:boolean;notice:string;caseReference:string;propertyId:string;agreedAmountPaise:number;stage:string;handoverChecklistSigned:boolean;societyTransferCompletedOrAcknowledged:boolean}
export interface LoanApplicationDto {id:string;lenderId:string;requestedAmountPaise:number;status:string}


export interface InvoiceReceiptDto extends InvoiceDto {capturedPaise:number}

export interface OwnerDraftSnapshotDto extends ListingDetailResponse {version?:number;ownerApprovedCurrentRevision?:boolean;draftPayloadJson:string|null}
export interface UpdateListingDraftRequest {draftStep:number;draftPayloadJson:string|null;headline:string;askingAmountPaise:number;changeSummary:string}
export interface UpdateListingDraftResult {id:string;draftStep:number;ownerApprovedCurrentRevision:boolean;status:string}

export type DocumentGate='G0'|'G1'|'G2'|'G3'|'G4'|'G5'|'G6';
export interface ChecklistRequirementDto {id:string;documentCode:string;title:string;gate:DocumentGate;basis:string;status:string;notApplicableReason:string|null}
export interface DocumentGateResultDto {caseId:string;gate:DocumentGate;passed:boolean;blockers:{documentCode:string;title:string;gate:DocumentGate;status:string}[]}




export interface OwnerVisitSummaryDto {id:string;slotStartUtc:string;slotEndUtc:string;status:string;assignedFieldExecUserId:string|null}


export interface ListingRevisionDto {id:string;revisionNumber:number;editedByUserId:string;changeSummary:string;recordedAtUtc:string}


export interface MyDocumentVersionDto {caseId?:string|null;id:string;documentCode:string;versionNumber:number;status:string;rejectionReason:string|null;createdAt:string}
export interface DocumentReplacementDto {id:string;documentCode:string;versionNumber:number;status:string}


export interface VisitSlotDto {slotStartUtc:string;slotEndUtc:string}
export interface VisitRequestDto extends VisitSlotDto {listingId:string;propertyId:string}
export interface CreatedRecordDto {id:string;status:string}
export interface SubmitOfferDto {listingId:string;amountPaise:number;expiresAtUtc:string;nonFinalTermsAcknowledged:boolean}
export interface OfferDecisionDto {dealId:string;caseReference:string;stage:string}
export interface EligibleStaffDto {id:string;fullName:string;role:string;serviceZoneCode:string|null}
export interface WorkspaceGateDto {gate:DocumentGate;passed:boolean;blockers:string[]}
export interface CaseUploadDto extends DocumentReplacementDto {caseId:string}
export interface SocietyTransferItemDto {id:string;dealId:string;documentCode:string;title:string;status:string;rejectionReason:string|null}
