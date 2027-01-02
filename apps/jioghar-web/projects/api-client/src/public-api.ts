import type {OfferDetail} from 'models';
import {validPublicImageResponse,validGalleryListingId} from 'models';
import {StaffDirectoryUserDto,StaffUserDetailDto,PropertyImportRowDto,PropertyImportDryRunDto,ReviewQueueDocumentDto,ComparableListingDto} from 'models';
import {SocietyTransferItemDto,VisitSlotDto,VisitRequestDto,CreatedRecordDto,SubmitOfferDto,OfferDecisionDto,EligibleStaffDto,CaseUploadDto} from 'models';
import { MarketingClaimsPolicyDto, MarketingClaimsCheckDto } from 'models';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import type { SmartMatchRequest,SmartMatchResponse,ApprovedMedia,PublishedAttribute } from 'models';
import type { AttributeAdminRecord, AttributeDraftRequest, AttributeDraftReceipt, DemandReport } from 'models';
import {
  DocumentGrantMetadataDto, DealSummaryDto, DealListItemDto, DealWorkspaceDto, MyEnquiryDto, MyQuoteDto, IdentityCaseStatusDto, NotificationPreferencesDto, ProfileUpdateRequest, RevenueReportDto, SlaReportDto, PipelineReportDto, PrivacyRequestDto, SocietyTransferStatusDto, CompletionSummaryDto, LoanApplicationDto, InvoiceReceiptDto, OwnerDraftSnapshotDto, UpdateListingDraftRequest, UpdateListingDraftResult, DocumentGate, ChecklistRequirementDto, DocumentGateResultDto, OwnerVisitSummaryDto, CapturedPaymentOrderDto, ListingRevisionDto, MyDocumentVersionDto, DocumentReplacementDto, StaffVisitDto, KeyCustodyDto, SocietyRequirementsDto, LeadActivityDto, AuthUser, CreateListingDraftRequest, OwnerListingDto, VisitDto, InvoiceDto, EnquiryResult, LeadQueueItem, LoanEligibilityRequest, LoanEligibilityResult,
  ComplianceStatusResponse, ComplianceItemDto, ComplianceExportDto,
  BuyerRequirementRecord, OtpChallengeResponse, SupportQueueItemDto,
  ListingDetailResponse, OfferSummaryDto, OwnerDraftProgress, PublicListingSummaryDto,
  RiskQueueItemDto, ListingReviewQueueItemDto,
  ServiceZoneDto, NotificationDto, SupportTicketDto, OperationalSummaryDto, LenderDto, LenderChecklistDto, UtilityGuideDto, SavedFavoriteDto, BuyerRequirementRequest, AccountProfileDto, DeletionRequestResult, RepresentativeCapacityDto, MasterLookupDto, AuditEventDto, ServicePlanDto
} from 'models';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => typeof location !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1') ? 'http://localhost:5000' : ''
});

@Injectable({ providedIn: 'root' })
export class JioGharApiClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  /** Fixed staff action mappings are constructed by the frontend contract, not server/user-supplied URLs. */
  staffManagementCommand(method:'POST'|'PUT'|'DELETE',path:string,body:unknown):Observable<unknown>{
    return this.http.request(method,this.baseUrl+'/api/v1/'+path,{body,withCredentials:true,headers:{'Content-Type':'application/json'}});
  }

  // V3.2 staff reads: explicit fixed endpoints; never infer authorization from menu visibility.
  adminCustomerSummary(id:string):Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/admin/customers/'+encodeURIComponent(id)+'/summary',{headers:{'Cache-Control':'no-store'}});}
  publicDemandBoard():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/reporting/demand/board',{params:{minCellSize:5},headers:{'Cache-Control':'no-store'}});}
  createOwnerIntake(payload:import('models').OwnerIntakeRequest,key:string):Observable<unknown>{return this.http.post(this.baseUrl+'/api/v1/crm/owner-intakes',payload,{headers:{'Idempotency-Key':key}});}
  myOwnerIntakes():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/crm/owner-intakes/my',{headers:{'Cache-Control':'no-store'}});}
  mySourcingCases():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/crm/sourcing-cases/my',{headers:{'Cache-Control':'no-store'}});}
  createSourcingCase(payload:import('models').SourcingRequest,key:string):Observable<unknown>{return this.http.post(this.baseUrl+'/api/v1/crm/sourcing-cases',payload,{headers:{'Idempotency-Key':key}});}
  withdrawSourcingCase(id:string,reason:string):Observable<unknown>{return this.http.post(this.baseUrl+'/api/v1/crm/sourcing-cases/'+encodeURIComponent(id)+'/close',{status:11,reason});}
  adminOwnerIntakes(params?: {page: number; pageSize: number; status: string}): Observable<unknown> {
    return this.http.get(this.baseUrl + '/api/v1/crm/owner-intakes/queue', {params, headers:{'Cache-Control':'no-store'}});
  }
  adminSourcingCases(params?: {page: number; pageSize: number; status: string}): Observable<unknown> {
    return this.http.get(this.baseUrl + '/api/v1/crm/sourcing-cases/queue', {params, headers:{'Cache-Control':'no-store'}});
  }
  adminOwnerIntakeDetail(id: string): Observable<unknown> {
    return this.http.get(this.baseUrl + '/api/v1/crm/owner-intakes/' + encodeURIComponent(id), {headers:{'Cache-Control':'no-store'}});
  }
  adminSourcingCaseDetail(id: string): Observable<unknown> {
    return this.http.get(this.baseUrl + '/api/v1/crm/sourcing-cases/' + encodeURIComponent(id), {headers:{'Cache-Control':'no-store'}});
  }
  adminOutreachCampaigns():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/configuration/outreach-campaigns',{headers:{'Cache-Control':'no-store'}});}
  adminReferrals():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/admin/referrals/queue',{headers:{'Cache-Control':'no-store'}});}
  adminPromotions():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/billing/quotes/promos',{headers:{'Cache-Control':'no-store'}});}
  adminRefunds():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/admin/billing/refunds',{headers:{'Cache-Control':'no-store'}});}
  adminOperatingCosts(params?: {page: number; pageSize: number}): Observable<unknown> {
    return this.http.get(this.baseUrl + '/api/v1/billing/operating-costs', {params, headers:{'Cache-Control':'no-store'}});
  }
  founderGrowth():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/reporting/growth',{headers:{'Cache-Control':'no-store'}});}
  founderConversion():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/reporting/conversion',{headers:{'Cache-Control':'no-store'}});}
  founderContribution():Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/reporting/contribution',{headers:{'Cache-Control':'no-store'}});}

  adminAttributeDefinitions():Observable<AttributeAdminRecord[]>{return this.http.get<AttributeAdminRecord[]>(this.baseUrl+'/api/v1/configuration/property-attributes',{headers:{'Cache-Control':'no-store'}});}
  createAttributeDraft(body:AttributeDraftRequest):Observable<AttributeDraftReceipt>{return this.http.post<AttributeDraftReceipt>(this.baseUrl+'/api/v1/configuration/property-attributes',body);}
  getAdminAttribute(id:string):Observable<AttributeAdminRecord>{return this.http.get<AttributeAdminRecord>(this.baseUrl+'/api/v1/configuration/property-attributes/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-store'}});}
  updateAttributeDraft(id:string,version:number,body:import('models').AttributeDraftUpdate):Observable<AttributeAdminRecord>{return this.http.put<AttributeAdminRecord>(this.baseUrl+'/api/v1/configuration/property-attributes/'+encodeURIComponent(id)+'/draft',body,{headers:{'If-Match':'"v'+version+'"'}});}
  attributeAction(id:string,version:number,action:Exclude<import('models').AttributeAction,'edit'>,notes:string):Observable<AttributeAdminRecord>{return this.http.post<AttributeAdminRecord>(this.baseUrl+'/api/v1/configuration/property-attributes/'+encodeURIComponent(id)+'/'+action,{notes},{headers:{'If-Match':'"v'+version+'"'}});}
  demandInsights():Observable<DemandReport>{return this.http.get<DemandReport>(this.baseUrl+'/api/v1/reporting/demand',{params:{minCohortSize:10},headers:{'Cache-Control':'no-store'}});}
  publicListingRevision(id:string):Observable<number>{return this.http.get<unknown>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-store'}}).pipe(map(raw=>{const r=raw as {id?:string;status?:string;version?:number};if(r?.id!==id||r.status!=='Published'||typeof r.version!=='number'||!Number.isSafeInteger(r.version)||r.version<1)throw Error('Published revision unavailable');return r.version;}));}
  publicTourMetadata(id:string):Observable<{listingId:string;has360Tour:boolean;title?:string}>{return this.http.get<{listingId:string;has360Tour:boolean;title?:string}>(this.baseUrl+'/api/v1/catalogue/listings/'+encodeURIComponent(id)+'/tour');}
  publicFloorPlanMetadata(id:string):Observable<{id:string;caption:string|null;scaleDisclaimer:string}[]>{return this.http.get<{id:string;caption:string|null;scaleDisclaimer:string}[]>(this.baseUrl+'/api/v1/catalogue/listings/'+encodeURIComponent(id)+'/floor-plan');}

  advancedSearch(query:Record<string,string>):Observable<unknown>{return this.http.get<unknown>(this.baseUrl+'/api/v1/catalogue/search/advanced',{params:query});}
  attributeDefinitions(intent:'Sale'|'Rent',lang:'en'|'hi-latn'|'mr'='en'):Observable<PublishedAttribute[]>{return this.http.get<PublishedAttribute[]>(this.baseUrl+'/api/v1/catalogue/attribute-definitions',{params:{intent:intent==='Sale'?'Buy':intent,lang}});}
  accountLanguage():Observable<unknown>{return this.http.get<unknown>(this.baseUrl+'/api/v1/identity/language',{headers:{'Cache-Control':'no-store'}});}
  updateAccountLanguage(preferredLanguage:'en'|'hi-latn'|'mr'):Observable<unknown>{return this.http.put<unknown>(this.baseUrl+'/api/v1/identity/language',{preferredLanguage});}
  localizedCatalogue(lang:'en'|'hi-latn'|'mr'):Observable<unknown>{return this.http.get<unknown>(this.baseUrl+'/api/v1/configuration/localization/catalogue',{params:{lang}});}
  /** Authenticated moderation preview; callers must require a scan-clean queue item, never raw preview URLs. */
  moderationMediaPreview(id:string):Observable<Blob>{return this.http.get(this.baseUrl+'/api/v1/media/'+encodeURIComponent(id)+'/download',{responseType:'blob',withCredentials:true,headers:{'Cache-Control':'no-store'}});}
  moderationQueue(page=1,pageSize=20):Observable<import('models').ModerationQueueDto>{return this.http.get<import('models').ModerationQueueDto>(this.baseUrl+'/api/v1/media/queue',{params:{page,pageSize},headers:{'Cache-Control':'no-store'}});}
  matchPolicies():Observable<import('models').MatchPolicyDto[]>{return this.http.get<import('models').MatchPolicyDto[]>(this.baseUrl+'/api/v1/configuration/match-policies',{headers:{'Cache-Control':'no-store'}});}
  restrictionRegister(activeOnly=true):Observable<import('models').RestrictionRecordDto[]>{return this.http.get<import('models').RestrictionRecordDto[]>(this.baseUrl+'/api/v1/admin/restrictions',{params:{activeOnly},headers:{'Cache-Control':'no-store'}});}
  importBatches():Observable<import('models').ImportBatchSummaryDto[]>{return this.http.get<import('models').ImportBatchSummaryDto[]>(this.baseUrl+'/api/v1/imports/properties/batches',{headers:{'Cache-Control':'no-store'}});}
  localityPois(locality=''):Observable<import('models').AdminPoiDto[]>{return this.http.get<import('models').AdminPoiDto[]>(this.baseUrl+'/api/v1/admin/content/pois',{params:locality?{locality}:{},headers:{'Cache-Control':'no-store'}});}
  providerReportedHealth():Observable<import('models').ProviderHealthDto>{return this.http.get<import('models').ProviderHealthDto>(this.baseUrl+'/api/v1/admin/operations/provider-health',{headers:{'Cache-Control':'no-store'}});}
  operationalJobs():Observable<import('models').OperationalJobsDto>{return this.http.get<import('models').OperationalJobsDto>(this.baseUrl+'/api/v1/admin/operations/failed-jobs',{headers:{'Cache-Control':'no-store'}});}
  auditPage(q:import('models').AuditQuery):Observable<import('models').AdminAuditEntry[]>{const params:Record<string,string|number>={page:q.page,limit:q.limit};for(const k of ['eventType','actorUserId','fromUtc','toUtc'] as const){const value=q[k];if(value)params[k]=value;}return this.http.get<import('models').AdminAuditEntry[]>(this.baseUrl+'/api/v1/admin/audit',{params,headers:{'Cache-Control':'no-store'}});}
  attributeHistory(id:string):Observable<import('models').AttributeHistoryDto>{return this.http.get<import('models').AttributeHistoryDto>(this.baseUrl+'/api/v1/configuration/property-attributes/'+encodeURIComponent(id)+'/history',{headers:{'Cache-Control':'no-store'}});}
  approvedMedia(id:string):Observable<ApprovedMedia[]>{return this.http.get<ApprovedMedia[]>(this.baseUrl+'/api/v1/catalogue/listings/'+encodeURIComponent(id)+'/media');}
  publicMediaUrl(id:string,variant?:'thumbnail'|'medium'):string{return this.baseUrl+'/api/v1/media/'+encodeURIComponent(id)+'/download'+(variant?'?variant='+variant:'');}
  /** This public-only raster fetch deliberately omits credentials: a privileged account must not surface nonpublic derivatives. */
  approvedPhotoBlob(id:string,variant?:'thumbnail'|'medium'):Observable<Blob>{return new Observable<Blob>(subscriber=>{
    const controller=new AbortController();
    if(!validGalleryListingId(id)){subscriber.error(Error('Invalid public media reference'));return;}
    fetch(this.publicMediaUrl(id,variant),{credentials:'omit',cache:'no-store',signal:controller.signal,redirect:'error'}).then(async r=>{
      if(!r.ok||!validPublicImageResponse(r.headers.get('content-type'),r.headers.get('cache-control'),r.headers.get('content-length')))throw Error('Approved image bytes unavailable');
      const blob=await r.blob();if(!blob.size||blob.size>12*1024*1024)throw Error('Invalid photo size');return blob;
    }).then(blob=>{subscriber.next(blob);subscriber.complete();},err=>subscriber.error(err));
    return ()=>controller.abort();
  });}
  smartMatches(payload:SmartMatchRequest):Observable<SmartMatchResponse>{return this.http.post<SmartMatchResponse>(this.baseUrl+'/api/v1/catalogue/matches',payload);}

  visitSlots(id:string):Observable<VisitSlotDto[]>{return this.http.get<VisitSlotDto[]>(this.baseUrl+'/api/v1/visits/slots/'+encodeURIComponent(id));}
  requestVisit(request:VisitRequestDto):Observable<CreatedRecordDto>{return this.http.post<CreatedRecordDto>(this.baseUrl+'/api/v1/visits',request);}
  rescheduleVisit(id:string,request:VisitSlotDto):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/visits/'+encodeURIComponent(id)+'/reschedule',request);}
  cancelVisit(id:string,reason:string):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/visits/'+encodeURIComponent(id)+'/cancel',{reason});}
  submitOffer(request:SubmitOfferDto):Observable<CreatedRecordDto>{return this.http.post<CreatedRecordDto>(this.baseUrl+'/api/v1/offers',request);}
  withdrawOffer(id:string):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/offers/'+encodeURIComponent(id)+'/withdraw',{});}
  rejectOffer(id:string):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/offers/'+encodeURIComponent(id)+'/reject',{});}
  acceptOffer(id:string,revision:number):Observable<OfferDecisionDto>{return this.http.post<OfferDecisionDto>(this.baseUrl+'/api/v1/offers/'+encodeURIComponent(id)+'/accept',{}, {params:{expectedRevision:revision}});}
  counterOffer(id:string,amountPaise:number,expiresAtUtc:string):Observable<CreatedRecordDto>{return this.http.post<CreatedRecordDto>(this.baseUrl+'/api/v1/offers/'+encodeURIComponent(id)+'/counter',{amountPaise,expiresAtUtc});}
  eligibleStaff(role:string):Observable<EligibleStaffDto[]>{return this.http.get<EligibleStaffDto[]>(this.baseUrl+'/api/v1/crm/staff/eligible',{params:{role}});}
  assignLead(id:string,rmUserId:string):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/crm/leads/'+encodeURIComponent(id)+'/assign',{rmUserId});}
  listingCorrections(id:string):Observable<ListingRevisionDto[]>{return this.http.get<ListingRevisionDto[]>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id)+'/corrections');}
  ownerListingAction(id:string,version:number,action:'owner-approve'|'submit'):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id)+'/'+action,{}, {headers:{'If-Match':'"'+String(version)+'"'}});}
  uploadCaseDocument(id:string,documentCode:string,file:File){const body=new FormData();body.append('caseId',id);body.append('documentCode',documentCode);body.append('file',file);return this.http.post<CaseUploadDto>(this.baseUrl+'/api/v1/documents/upload',body,{observe:'events',reportProgress:true});}
  requestListingChanges(id:string,reason:string):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id)+'/request-changes',{reason});}
  publishListing(id:string):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id)+'/publish',{});}
  uploadListingMedia(id:string,version:number,file:File,mediaKind:string,caption:string,sortOrder:number,isCover:boolean){const body=new FormData();body.append('file',file);body.append('mediaKind',mediaKind);body.append('caption',caption);body.append('sortOrder',String(sortOrder));body.append('isCover',String(isCover));return this.http.post<{id:string;mediaKind:string;sortOrder:number;isCover:boolean}>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id)+'/media',body,{headers:{'If-Match':'"'+String(version)+'"'}});}
  listingMedia(id:string){return this.http.get<{id:string;mediaKind:string;caption:string|null;sortOrder:number;isCover:boolean}[]>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id)+'/media');}
  staffUsers():Observable<StaffDirectoryUserDto[]>{return this.http.get<StaffDirectoryUserDto[]|{items:StaffDirectoryUserDto[]}>(this.baseUrl+'/api/v1/admin/users',{params:{page:1,pageSize:100},headers:{'Cache-Control':'no-store'}}).pipe(map(result=>Array.isArray(result)?result:result.items));}
  staffUsersPage(params:{page:number;pageSize:number;role?:string;userKind?:string;search?:string;status?:string}):Observable<{page:number;pageSize:number;totalCount:number;items:StaffDirectoryUserDto[]}>{const query:Record<string,string|number>={page:params.page,pageSize:params.pageSize};for(const key of ['role','userKind','search','status'] as const){const value=params[key];if(value?.trim())query[key]=value.trim();}return this.http.get<{page:number;pageSize:number;totalCount:number;items:StaffDirectoryUserDto[]}>(this.baseUrl+'/api/v1/admin/users',{params:query,headers:{'Cache-Control':'no-store'}});}
  staffUserDetail(id:string):Observable<StaffUserDetailDto>{return this.http.get<StaffUserDetailDto>(this.baseUrl+'/api/v1/admin/users/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-store'}});}
  propertyImportDryRun(sourceName:string,rows:PropertyImportRowDto[]):Observable<PropertyImportDryRunDto>{return this.http.post<PropertyImportDryRunDto>(this.baseUrl+'/api/v1/imports/properties/dry-run',{sourceName,rows,approvedForExecution:false});}
  compareListings(ids:readonly string[]):Observable<ComparableListingDto[]>{return this.http.get<ComparableListingDto[]>(this.baseUrl+'/api/v1/catalogue/compare',{params:{ids:[...ids]}});}
  documentReviewQueue():Observable<ReviewQueueDocumentDto[]>{return this.http.get<ReviewQueueDocumentDto[]>(this.baseUrl+'/api/v1/documents/queue',{headers:{'Cache-Control':'no-store'}});}
  getServiceZones(onlyEnabled = true): Observable<ServiceZoneDto[]> {
    return this.http.get<ServiceZoneDto[]>(
      `${this.baseUrl}/api/v1/configuration/service-zones?onlyEnabled=${onlyEnabled}`
    );
  }

  complianceExport(reason:string):Observable<ComplianceExportDto>{return this.http.get<ComplianceExportDto>(this.baseUrl+'/api/v1/company/compliance/export',{params:{reason},headers:{'Cache-Control':'no-cache, no-store'}});}
  companyComplianceRecords(): Observable<ComplianceItemDto[]> {return this.http.get<ComplianceItemDto[]>(this.baseUrl+'/api/v1/company/compliance');}

  getComplianceStatus(): Observable<ComplianceStatusResponse> {
    return this.http.get<ComplianceStatusResponse>(
      `${this.baseUrl}/api/v1/company/compliance/status`
    );
  }

  challengeOtp(mobileOrEmail: string, channel = 'sms'): Observable<OtpChallengeResponse> {
    return this.http.post<OtpChallengeResponse>(`${this.baseUrl}/api/v1/auth/otp/challenge`, {
      mobileOrEmail,
      channel
    });
  }

  verifyOtp(payload: {
    challengeId: string;
    code: string;
    fullName?: string;
    adultDeclared: boolean;
  }): Observable<AuthUser> {
    return this.http.post<AuthUser>(`${this.baseUrl}/api/v1/auth/otp/verify`, payload);
  }

  me(): Observable<{ userId: string; roles: string[]; isAuthenticated: boolean }> {
    return this.http.get<{ userId: string; roles: string[]; isAuthenticated: boolean }>(
      `${this.baseUrl}/api/v1/auth/me`
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/api/v1/auth/logout`, {});
  }

  searchPublishedListings(params?: {
    transactionType?: number;
    locality?: string;
    pincode?: string;
  }): Observable<PublicListingSummaryDto[]> {
    const query = new URLSearchParams();
    if (params?.transactionType) query.set('transactionType', String(params.transactionType));
    if (params?.locality) query.set('locality', params.locality);
    if (params?.pincode) query.set('pincode', params.pincode);
    const qs = query.toString();
    return this.http.get<PublicListingSummaryDto[]>(
      `${this.baseUrl}/api/v1/listings/search${qs ? `?${qs}` : ''}`
    );
  }

  private listingDetail(id: string): Observable<ListingDetailResponse> {
    return this.http.get<ListingDetailResponse>(this.baseUrl + '/api/v1/listings/' + encodeURIComponent(id), {
      headers: { 'Cache-Control': 'no-cache, no-store' }
    });
  }

  publicListing(requestedId: string): Observable<PublicListingSummaryDto | null> {
    return this.listingDetail(requestedId).pipe(
      map(response => {
        const { id, status } = response;
        if (id.toLowerCase() !== requestedId.toLowerCase() || status !== 'Published') return null;
        const { transactionType, category, locality, pincode, headline, askingAmountPaise,
          areaValue, areaBasis, areaUnit, approxLatitude, approxLongitude } = response;
        return { listingId: id, ...(response.propertyId?{propertyId:response.propertyId}:{}), status, transactionType, category, locality, pincode, headline,
          askingAmountPaise, areaValue, areaBasis, areaUnit, approxLatitude, approxLongitude };
      }),
      catchError((error: HttpErrorResponse) => error.status === 404 ? of(null) : throwError(() => error))
    );
  }

  ownerDraftProgress(listing: OwnerListingDto): Observable<OwnerDraftProgress | null> {
    return this.listingDetail(listing.id).pipe(map(response => {
      const { id, propertyId, draftStep, areaValue, areaBasis, areaUnit } = response;
      if (id !== listing.id || propertyId !== listing.propertyId ||
          !Number.isInteger(draftStep) || draftStep === null || draftStep < 1 || draftStep > 10) return null;
      return { draftStep, areaValue, areaBasis, areaUnit };
    }));
  }

  createListingDraft(payload: CreateListingDraftRequest): Observable<{ id: string; propertyId: string; status: string }> {
    return this.http.post<{ id: string; propertyId: string; status: string }>(
      `${this.baseUrl}/api/v1/listings`,
      payload
    );
  }

  getListingReviewQueue(): Observable<ListingReviewQueueItemDto[]> {
    return this.http.get<ListingReviewQueueItemDto[]>(this.baseUrl+'/api/v1/listings/review-queue');
  }

  getRiskQueue(): Observable<RiskQueueItemDto[]> {
    return this.http.get<RiskQueueItemDto[]>(`${this.baseUrl}/api/v1/risk/queue`);
  }

  myListings(): Observable<OwnerListingDto[]> {
    return this.http.get<OwnerListingDto[]>(this.baseUrl + '/api/v1/listings/my');
  }
  ownerListingInsights(id:string):Observable<unknown>{return this.http.get<unknown>(this.baseUrl+'/api/v1/reporting/owner-listings/'+encodeURIComponent(id)+'/insights',{headers:{'Cache-Control':'no-store'}});}
  searchAlerts():Observable<unknown>{return this.http.get<unknown>(this.baseUrl+'/api/v1/communications/search-alerts',{headers:{'Cache-Control':'no-store'}});}
  upsertSearchAlert(payload:{requirementProfileId:string;channel:string;frequency:string;isEnabled:boolean;quietStartHourIst:number;quietEndHourIst:number}):Observable<unknown>{return this.http.put<unknown>(this.baseUrl+'/api/v1/communications/search-alerts',payload);}
  offerDetail(id:string):Observable<OfferDetail>{return this.http.get<OfferDetail>(this.baseUrl+'/api/v1/offers/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-cache, no-store'}});}
  myOffers(): Observable<OfferSummaryDto[]> {
    return this.http.get<OfferSummaryDto[]>(this.baseUrl + '/api/v1/offers/my', {
      headers: { 'Cache-Control': 'no-cache, no-store' }
    });
  }

  fieldAgenda(): Observable<VisitDto[]> {
    return this.http.get<VisitDto[]>(this.baseUrl + '/api/v1/visits/field-agenda', {
      headers: { 'Cache-Control': 'no-cache, no-store' }
    });
  }

  myVisits(): Observable<VisitDto[]> {
    return this.http.get<VisitDto[]>(this.baseUrl + '/api/v1/visits/my');
  }
  documentGrantMetadata(id:string):Observable<DocumentGrantMetadataDto>{return this.http.get<DocumentGrantMetadataDto>(this.baseUrl+'/api/v1/documents/grants/'+encodeURIComponent(id)+'/view',{headers:{'Cache-Control':'no-cache, no-store'}});}
  myDeals():Observable<DealListItemDto[]>{return this.http.get<DealListItemDto[]>(this.baseUrl+'/api/v1/deals/my');}
  dealWorkspace(id:string):Observable<DealWorkspaceDto>{return this.http.get<DealWorkspaceDto>(this.baseUrl+'/api/v1/deals/'+encodeURIComponent(id)+'/workspace');}
  myEnquiries():Observable<MyEnquiryDto[]>{return this.http.get<MyEnquiryDto[]>(this.baseUrl+'/api/v1/crm/leads/my');}
  myIdentityCases():Observable<IdentityCaseStatusDto[]>{return this.http.get<IdentityCaseStatusDto[]>(this.baseUrl+'/api/v1/verification/identity/my');}
  myQuotes():Observable<MyQuoteDto[]>{return this.http.get<MyQuoteDto[]>(this.baseUrl+'/api/v1/billing/quotes/my');}
  dealRecord(id:string):Observable<DealSummaryDto>{return this.http.get<DealSummaryDto>(this.baseUrl+'/api/v1/deals/'+encodeURIComponent(id));}
  myInvoices(): Observable<InvoiceDto[]> {
    return this.http.get<InvoiceDto[]>(this.baseUrl + '/api/v1/billing/invoices/my');
  }
  createEnquiry(listingId: string, intendedTimeline: string): Observable<EnquiryResult> {
    return this.http.post<EnquiryResult>(this.baseUrl + '/api/v1/crm/leads', { listingId, intendedTimeline });
  }
  getLeadQueue(): Observable<LeadQueueItem[]> {
    return this.http.get<LeadQueueItem[]>(this.baseUrl + '/api/v1/crm/leads/queue');
  }
  calculateLoanEligibility(payload: LoanEligibilityRequest): Observable<LoanEligibilityResult> {
    return this.http.post<LoanEligibilityResult>(this.baseUrl + '/api/v1/loan/eligibility', payload);
  }
  caseChecklist(id:string):Observable<ChecklistRequirementDto[]>{return this.http.get<ChecklistRequirementDto[]>(this.baseUrl+'/api/v1/documents/checklist/'+encodeURIComponent(id));}
  documentGate(id:string,gate:DocumentGate):Observable<DocumentGateResultDto>{return this.http.get<DocumentGateResultDto>(this.baseUrl+'/api/v1/documents/gates/'+encodeURIComponent(id),{params:{gate}});}
  ownerDraftSnapshot(id:string):Observable<OwnerDraftSnapshotDto>{return this.http.get<OwnerDraftSnapshotDto>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id));}
  updateListingDraft(id:string,version:number,request:UpdateListingDraftRequest):Observable<UpdateListingDraftResult>{return this.http.put<UpdateListingDraftResult>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id)+'/draft',request,{headers:{'If-Match':'"'+String(version)+'"'}});}
  invoiceReceipt(id:string):Observable<InvoiceReceiptDto>{return this.http.get<InvoiceReceiptDto>(this.baseUrl+'/api/v1/billing/invoices/'+encodeURIComponent(id)+'/receipt');}
  notificationPreferences():Observable<NotificationPreferencesDto>{return this.http.get<NotificationPreferencesDto>(this.baseUrl+'/api/v1/notifications/preferences');}
  updateNotificationPreferences(request:NotificationPreferencesDto):Observable<void>{return this.http.put<void>(this.baseUrl+'/api/v1/notifications/preferences',request);}
  updateProfile(request:ProfileUpdateRequest):Observable<void>{return this.http.put<void>(this.baseUrl+'/api/v1/identity/profile',request);}
  listingRevisions(id:string):Observable<ListingRevisionDto[]>{return this.http.get<ListingRevisionDto[]>(this.baseUrl+'/api/v1/listings/'+encodeURIComponent(id)+'/revisions');}
  ownerVisits(id:string):Observable<OwnerVisitSummaryDto[]>{return this.http.get<OwnerVisitSummaryDto[]>(this.baseUrl+'/api/v1/visits/listing/'+encodeURIComponent(id));}
  capturedPaymentOrders():Observable<CapturedPaymentOrderDto[]>{return this.http.get<CapturedPaymentOrderDto[]>(this.baseUrl+'/api/v1/billing/settlements');}
  revenueReport():Observable<RevenueReportDto>{return this.http.get<RevenueReportDto>(this.baseUrl+'/api/v1/reports/revenue');}
  slaReport():Observable<SlaReportDto>{return this.http.get<SlaReportDto>(this.baseUrl+'/api/v1/reports/sla');}
  pipelineReport():Observable<PipelineReportDto>{return this.http.get<PipelineReportDto>(this.baseUrl+'/api/v1/reports/pipeline');}
  privacyRequests():Observable<PrivacyRequestDto[]>{return this.http.get<PrivacyRequestDto[]>(this.baseUrl+'/api/v1/admin/deletion-requests');}
  societyChecklist(id:string):Observable<SocietyTransferItemDto[]>{return this.http.get<SocietyTransferItemDto[]>(this.baseUrl+'/api/v1/society/transfer/'+encodeURIComponent(id)+'/checklist');}
  societyTransferStatus(dealId:string):Observable<SocietyTransferStatusDto>{return this.http.get<SocietyTransferStatusDto>(this.baseUrl+'/api/v1/society/transfer/'+encodeURIComponent(dealId)+'/status');}
  completionSummary(dealId:string):Observable<CompletionSummaryDto>{return this.http.get<CompletionSummaryDto>(this.baseUrl+'/api/v1/post-possession/completion/'+encodeURIComponent(dealId));}
  loanApplications(dealId:string):Observable<LoanApplicationDto[]>{return this.http.get<LoanApplicationDto[]>(this.baseUrl+'/api/v1/loan/applications/'+encodeURIComponent(dealId));}
  notifications():Observable<NotificationDto[]>{return this.http.get<NotificationDto[]>(this.baseUrl+'/api/v1/notifications');}
  markNotificationRead(id:string):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/notifications/'+encodeURIComponent(id)+'/read',{});}
  createSupportTicket(category:number,subject:string,description:string):Observable<{id:string;status:string;slaDueAtUtc:string}>{return this.http.post<{id:string;status:string;slaDueAtUtc:string}>(this.baseUrl+'/api/v1/support/tickets',{linkedDealId:null,category,subject,description});}
  mySupportTickets():Observable<SupportTicketDto[]>{return this.http.get<SupportTicketDto[]>(this.baseUrl+'/api/v1/support/tickets/my');}
  supportTicketDetail(id:string):Observable<unknown>{return this.http.get(this.baseUrl+'/api/v1/support/tickets/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-store'}});}
  supportQueue(): Observable<SupportQueueItemDto[]> {
    return this.http.get<SupportQueueItemDto[]>(this.baseUrl + '/api/v1/support/tickets/queue', {
      headers: { 'Cache-Control': 'no-cache, no-store' }
    });
  }
  lenders():Observable<LenderDto[]>{return this.http.get<LenderDto[]>(this.baseUrl+'/api/v1/loan/lenders');}
  lenderChecklist(id:string):Observable<LenderChecklistDto>{return this.http.get<LenderChecklistDto>(this.baseUrl+'/api/v1/loan/checklist/'+encodeURIComponent(id));}
  utilityGuide():Observable<UtilityGuideDto>{return this.http.get<UtilityGuideDto>(this.baseUrl+'/api/v1/post-possession/utility-guide');}
  shortlists():Observable<unknown>{return this.http.get<unknown>(this.baseUrl+'/api/v1/catalogue/shortlists',{headers:{'Cache-Control':'no-store'}});}
  shortlist(id:string):Observable<unknown>{return this.http.get<unknown>(this.baseUrl+'/api/v1/catalogue/shortlists/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-store'}});}
  createShortlist(name:string):Observable<unknown>{return this.http.post<unknown>(this.baseUrl+'/api/v1/catalogue/shortlists',{name});}
  addShortlistItem(id:string,listingId:string):Observable<unknown>{return this.http.post<unknown>(this.baseUrl+'/api/v1/catalogue/shortlists/'+encodeURIComponent(id)+'/items',{listingId});}
  removeShortlistItem(id:string,listingId:string):Observable<void>{return this.http.delete<void>(this.baseUrl+'/api/v1/catalogue/shortlists/'+encodeURIComponent(id)+'/items/'+encodeURIComponent(listingId));}
  postShortlistComment(id:string,listingId:string,body:string):Observable<unknown>{return this.http.post<unknown>(this.baseUrl+'/api/v1/catalogue/shortlists/'+encodeURIComponent(id)+'/comments',{listingId,body});}
  revokeShortlistMember(id:string,memberId:string):Observable<void>{return this.http.delete<void>(this.baseUrl+'/api/v1/catalogue/shortlists/'+encodeURIComponent(id)+'/members/'+encodeURIComponent(memberId));}
  suggestVisitPlan(payload:{listingIds:string[];preferredDate:string;bufferMinutes:number}):Observable<unknown>{return this.http.post<unknown>(this.baseUrl+'/api/v1/visits/plans',payload);}
  favorites():Observable<SavedFavoriteDto[]>{return this.http.get<SavedFavoriteDto[]>(this.baseUrl+'/api/v1/catalogue/favorites');}
  saveFavorite(id:string):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/catalogue/favorites/'+encodeURIComponent(id),{});}
  removeFavorite(id:string):Observable<void>{return this.http.delete<void>(this.baseUrl+'/api/v1/catalogue/favorites/'+encodeURIComponent(id));}
  saveRequirement(payload:BuyerRequirementRequest):Observable<{id:string}>{return this.http.post<{id:string}>(this.baseUrl+'/api/v1/catalogue/requirements',payload);}
  requirementProfiles():Observable<import('models').RequirementProfileRecord[]>{return this.http.get<import('models').RequirementProfileRecord[]>(this.baseUrl+'/api/v1/catalogue/requirement-profiles',{headers:{'Cache-Control':'no-store'}});}
  createRequirementProfile(payload:import('models').RequirementProfileRequest):Observable<import('models').RequirementProfileRecord>{return this.http.post<import('models').RequirementProfileRecord>(this.baseUrl+'/api/v1/catalogue/requirement-profiles',payload);}
  requirementProfile(id:string):Observable<import('models').RequirementProfileRecord>{return this.http.get<import('models').RequirementProfileRecord>(this.baseUrl+'/api/v1/catalogue/requirement-profiles/'+encodeURIComponent(id),{headers:{'Cache-Control':'no-store'}});}
  updateRequirementProfile(id:string,version:number,payload:import('models').RequirementProfileRequest):Observable<import('models').RequirementProfileRecord>{return this.http.put<import('models').RequirementProfileRecord>(this.baseUrl+'/api/v1/catalogue/requirement-profiles/'+encodeURIComponent(id),payload,{headers:{'If-Match':`"v${version}"`}});}
  deleteRequirementProfile(id:string,version:number):Observable<void>{return this.http.delete<void>(this.baseUrl+'/api/v1/catalogue/requirement-profiles/'+encodeURIComponent(id),{headers:{'If-Match':`"v${version}"`}});}
  smartMatchesForProfile(profileId:string):Observable<SmartMatchResponse>{return this.http.post<SmartMatchResponse>(this.baseUrl+'/api/v1/catalogue/matches',{profileId,includeNeedsConfirmation:true});}
  myRequirements(): Observable<BuyerRequirementRecord[]> {
    return this.http.get<BuyerRequirementRecord[]>(this.baseUrl + '/api/v1/catalogue/requirements', {
      headers: { 'Cache-Control': 'no-cache, no-store' }
    });
  }
  profile():Observable<AccountProfileDto>{return this.http.get<AccountProfileDto>(this.baseUrl+'/api/v1/identity/profile');}
  requestDeletion(reason:string):Observable<DeletionRequestResult>{return this.http.post<DeletionRequestResult>(this.baseUrl+'/api/v1/identity/deletion-request',{reason});}
  representativeCapacity():Observable<RepresentativeCapacityDto>{return this.http.get<RepresentativeCapacityDto>(this.baseUrl+'/api/v1/representative/capacity');}
  claimsPolicy():Observable<MarketingClaimsPolicyDto>{return this.http.get<MarketingClaimsPolicyDto>(this.baseUrl+'/api/v1/content/claims-policy');}
  checkClaims(text:string):Observable<MarketingClaimsCheckDto>{return this.http.post<MarketingClaimsCheckDto>(this.baseUrl+'/api/v1/content/claims-check',{text});}
  masters(includeInactive=false):Observable<MasterLookupDto[]>{return this.http.get<MasterLookupDto[]>(this.baseUrl+'/api/v1/configuration/masters',{params:{includeInactive}});}
  auditEvents(limit=50):Observable<AuditEventDto[]>{return this.http.get<AuditEventDto[]>(this.baseUrl+'/api/v1/admin/audit?limit='+Math.min(100,Math.max(1,limit)));}
  servicePlans():Observable<ServicePlanDto[]>{return this.http.get<ServicePlanDto[]>(this.baseUrl+'/api/v1/billing/quotes/plans');}
  staffServicePlans():Observable<ServicePlanDto[]>{return this.http.get<ServicePlanDto[]>(this.baseUrl+'/api/v1/billing/quotes/plans/staff',{headers:{'Cache-Control':'no-store'}});}
  exportOperationalSummary(reason:string):Observable<OperationalSummaryDto>{return this.http.get<OperationalSummaryDto>(this.baseUrl+'/api/v1/reports/export',{params:{reason}});}
  healthProbe(kind:'live'|'ready'):Observable<number>{return this.http.get(this.baseUrl+'/health/'+kind,{observe:'response',responseType:'text'}).pipe(map(r=>r.status));}
  myDocuments():Observable<MyDocumentVersionDto[]>{return this.http.get<MyDocumentVersionDto[]>(this.baseUrl+'/api/v1/documents/my',{headers:{'Cache-Control':'no-store'}});}
  replaceDocument(id:string,file:File){const body=new FormData();body.append('file',file);return this.http.post<DocumentReplacementDto>(this.baseUrl+'/api/v1/documents/'+encodeURIComponent(id)+'/replace',body,{observe:'events',reportProgress:true});}
  submitRiskAppeal(id:string,reason:string):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/risk/'+encodeURIComponent(id)+'/appeal',{reason});}
  staffFieldAgenda():Observable<StaffVisitDto[]>{return this.http.get<StaffVisitDto[]>(this.baseUrl+'/api/v1/visits/field-agenda',{headers:{'Cache-Control':'no-store'}});}
  visitOutcome(id:string,request:{outcome:4|5|6;notes:string;keyIssued:boolean;keyReturned:boolean}):Observable<void>{return this.http.post<void>(this.baseUrl+'/api/v1/visits/'+encodeURIComponent(id)+'/outcome',request);}
  unreturnedKeys():Observable<KeyCustodyDto[]>{return this.http.get<KeyCustodyDto[]>(this.baseUrl+'/api/v1/visits/custody/unreturned');}
  societyRequirements(societyId:string):Observable<SocietyRequirementsDto>{return this.http.get<SocietyRequirementsDto>(this.baseUrl+'/api/v1/society/'+encodeURIComponent(societyId)+'/requirements');}
  leadActivities(id:string):Observable<LeadActivityDto[]>{return this.http.get<LeadActivityDto[]>(this.baseUrl+'/api/v1/crm/leads/'+encodeURIComponent(id)+'/activities');}
  operationalSummary():Observable<OperationalSummaryDto>{return this.http.get<OperationalSummaryDto>(this.baseUrl+'/api/v1/reports/summary');}
}












