export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  code?: string;
  detail?: string;
  traceId?: string;
  fieldErrors?: Record<string, string[]>;
  blockingRequirements?: string[];
}

export interface ServiceZoneDto {
  id: string;
  code: string;
  name: string;
  city: string;
  isEnabled: boolean;
  openHourIst: number;
  closeHourIst: number;
  pincodes: string[];
}

export interface ComplianceItemDto {
  id: string;
  kind: string;
  legalEntityName: string;
  registrationNumber: string | null;
  permittedGeography: string;
  effectiveFrom: string | null;
  expiresOn: string | null;
  isMandatoryForPaidTransactions: boolean;
  status: string;
  evidenceReference: string | null;
}

export interface ComplianceStatusResponse {
  canAcceptPaidTransactions: boolean;
  blockingReasons: string[];
  items: ComplianceItemDto[];
}

export interface AuthUser {
  id: string;
  fullName: string;
  roles: string[];
}

export interface OtpChallengeResponse {
  challengeId: string;
  maskedTarget: string;
  expiresAtUtc: string;
  devOnlyOtpHint?: string | null;
}

export interface PublicListingSummaryDto {
  propertyId?:string;
  listingId: string;
  transactionType: string;
  category: string;
  locality: string;
  pincode: string;
  headline: string;
  askingAmountPaise: number;
  areaValue: number;
  areaBasis: string;
  areaUnit: string;
  approxLatitude: number;
  approxLongitude: number;
  status: string;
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

export interface ListingReviewQueueItemDto {
  listingId: string;
  headline: string;
  locality: string;
  pincode: string;
  category: string;
  transactionType: string;
  askingAmountPaise: number;
  status: 'Verification' | 'ReadyForOwnerApproval';
  version: number;
  updatedAt: string;
}

export interface RiskQueueItemDto {
  id: string;
  listingId: string;
  riskScore: number;
  decision: string;
  riskFactors: string[];
  appealReason: string | null;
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

export interface VisitDto {
  id: string; listingId: string; slotStartUtc: string; slotEndUtc: string; status: string;
}
export interface InvoiceDto {
  id: string; invoiceNumber: string; dealId: string; totalAmountPaise: number; status: string; issuedAtUtc: string;
}
export interface EnquiryResult { id: string; status: string; deduplicated: boolean }
export interface LeadQueueItem {
  id: string; listingId: string; buyerUserId: string; assignedRmUserId: string | null; status: string; slaDueAtUtc: string;
}
export interface LoanEligibilityRequest {
  monthlyNetIncomePaise: number; existingMonthlyObligationsPaise: number; propertyPricePaise: number;
  tenureYears?: number; annualRatePercent?: number;
}
export interface LoanEligibilityResult {
  indicativeMaxLoanPaise: number; estimatedMonthlyEmiPaise: number; disclaimer: string; isIndicativeOnly: boolean;
}


export interface CreateListingDraftRequest {
  transactionType: number; buildingOrSocietyName: string; locality: string; pincode: string; privateUnitNumber: string;
  category: number; areaValue: number; areaBasis: number; areaUnit: number; approxLatitude: number; approxLongitude: number;
  headline: string; askingAmountPaise: number; securityDepositPaise?: number | null; monthlyMaintenancePaise?: number | null;
}

export interface NotificationDto { id:string;title:string;body:string;deepLinkRoute:string|null;isRead:boolean;createdAt:string }
export interface SupportTicketDto {id:string;subject:string;category:string;status:string;slaDueAtUtc:string}
export interface SupportQueueItemDto extends SupportTicketDto {
  assignedStaffUserId: string | null;
}
export interface OperationalSummaryDto {publishedListings:number;totalLeads:number;completedVisits:number;activeDeals:number;issuedServiceInvoices:number;openSupportTickets:number}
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

export interface MasterLookupDto {id:string;category:string;code:string;displayName:string;metadataJson:string;effectiveFrom:string;isActive?:boolean}
export interface AuditEventDto {id:string;actorUserId:string|null;action:string;resourceType:string;resourceId:string;correlationId:string;sanitizedSummary:string;occurredAtUtc:string}
export interface ServicePlanDto {id:string;code:string;name:string;transactionType:string;payerRole:string;baseFeePaise:number;taxRatePercent:number;feeTriggerMilestone:string;isApprovedForProduction?:boolean;isFreeTier?:boolean;visitAllowance?:number;entitlementsJson?:string;additionalChargesJson?:string;cancellationPolicy?:string|null;refundPolicy?:string|null;effectiveFromUtc?:string|null;effectiveToUtc?:string|null}

export interface MarketingClaimsPolicyDto {policyVersion:string;requiredPositioning:string;prohibitedClaims:string[]}
export interface MarketingClaimsCheckDto {passed:boolean;violations:string[]}

export interface DealSummaryDto {id:string;caseReference:string;propertyId:string;listingId:string;agreedAmountPaise:number;stage:string;handoverChecklistSigned:boolean;societyTransferCompletedOrAcknowledged:boolean;nextAction:string}

export interface ComplianceExportDto {exportedAtUtc:string;requestedByUserId:string;reason:string;itemCount:number;items:Pick<ComplianceItemDto,'id'|'kind'|'legalEntityName'|'registrationNumber'|'permittedGeography'|'effectiveFrom'|'expiresOn'|'status'>[]}

export interface DocumentGrantMetadataDto {grantId:string;id:string;documentCode:string;versionNumber:number;status:string;purpose:string;expiresAtUtc:string;deliveryTokenValidSeconds:number}
export interface DealListItemDto extends Omit<DealSummaryDto,'nextAction'> {}
/** Projection of the participant workspace, not a document-gate result. */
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
export interface RevenueReportDto {totalInvoicedPaise:number;paidInvoicedPaise:number;totalRefundsPaise:number;totalCreditNotesPaise:number}
export interface SlaReportDto {evaluatedAtUtc:string;overdueLeads:number;overdueTickets:number}
export interface PipelineReportDto {listingsByStatus:{status:string;count:number}[];dealsByStage:{stage:string;count:number}[]}
export interface PrivacyRequestDto {id:string;userId:string;reason:string|null;status:string;requestedAtUtc:string;dueAtUtc:string}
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
export interface CapturedPaymentOrderDto {id:string;invoiceId:string;providerOrderId:string;amountPaise:number;status:string;updatedAt:string}
export interface ListingRevisionDto {id:string;revisionNumber:number;editedByUserId:string;changeSummary:string;recordedAtUtc:string}
export interface MyDocumentVersionDto {caseId?:string|null;id:string;documentCode:string;versionNumber:number;status:string;rejectionReason:string|null;createdAt:string}
export interface DocumentReplacementDto {id:string;documentCode:string;versionNumber:number;status:string}
export interface StaffVisitDto extends VisitDto {propertyId:string;assignedFieldExecUserId:string|null}
export interface KeyCustodyDto {id:string;visitId:string;propertyId:string;custodianUserId:string;keyDescription:string;issuedAtUtc:string}
export interface SocietyRequirementsDto {societyId:string;isDefaultMumbaiFallback:boolean;items?:{code:string;title:string}[];societyName?:string;transferFeePaise?:number;timelineDays?:number;requirementsJson?:string}
export interface LeadActivityDto {id:string;actorUserId:string;activityType:string;notes:string;occurredAtUtc:string}

export interface VisitSlotDto {slotStartUtc:string;slotEndUtc:string}
export interface VisitRequestDto extends VisitSlotDto {listingId:string;propertyId:string}
export interface CreatedRecordDto {id:string;status:string}
export interface SubmitOfferDto {listingId:string;amountPaise:number;expiresAtUtc:string;nonFinalTermsAcknowledged:boolean}
export interface OfferDecisionDto {dealId:string;caseReference:string;stage:string}
export interface EligibleStaffDto {id:string;fullName:string;role:string;serviceZoneCode:string|null}
export interface WorkspaceGateDto {gate:DocumentGate;passed:boolean;blockers:string[]}
export interface CaseUploadDto extends DocumentReplacementDto {caseId:string}
export interface SocietyTransferItemDto {id:string;dealId:string;documentCode:string;title:string;status:string;rejectionReason:string|null}

export interface StaffDirectoryUserDto {id:string;fullName:string;maskedMobile:string;status:string;roles:{role:string;serviceZoneCode:string|null}[]}
export interface StaffUserDetailDto {id:string;fullName:string;status:string;preferredLanguage:string;roles:{role:string;serviceZoneCode:string|null;grantedAtUtc:string}[];restrictions:{id:string;reason:string;appliedAtUtc:string;revokedAtUtc:string|null}[];consents:AccountProfileDto['consents']}
export interface PropertyImportRowDto {ownerUserId:string;buildingOrSocietyName:string;locality:string;pincode:string;privateUnitNumber:string;category:number;areaValue:number;transactionType:number;askingAmountPaise:number;headline:string}
export interface PropertyImportDryRunDto {sourceName:string;totalRows:number;results:{rowIndex:number;pincode:string;buildingOrSocietyName:string;valid:boolean;status:string}[]}
/** Current published comparison projection; missing charges are unknown, not zero. */
export interface ComparableListingDto {id:string;transactionType:string;category:string;locality:string;pincode:string;headline:string;askingAmountPaise:number;securityDepositPaise:number|null;monthlyMaintenancePaise:number|null;areaValue:number;areaBasis:string;areaUnit:string}
export interface ReviewQueueDocumentDto {id:string;caseId:string|null;documentCode:string;versionNumber:number;status:string;createdAt:string}

/** V3.1 SmartDiscoveryController: only its currently evaluated criteria. */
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
export interface SmartMatchResult {id:string;headline:string;locality:string;askingAmountPaise:number;matchScorePercent:number|null;coveragePercent:number|null;scoreStatus:'Scored'|'NoSoftPreferences'|'InsufficientInformation';policyVersion:number;matchedReasons:string[];unmatchedReasons:string[];unknownFacts:string[]}
export interface SmartMatchResponse {policyVersion:number;minCoveragePercent:number;results:SmartMatchResult[];needsConfirmation:{id:string;headline:string;unknownFacts:string[]}[];explicitRelaxationSuggestions:string[]}
export * from './lib/smart-discovery';
export * from './lib/admin-discovery';

export * from './lib/admin-operations';

export * from './lib/public-gallery';
export * from './lib/customer-acquisition';

export * from './lib/public-demand-board';
export * from './lib/own-ticket-detail';

export * from './lib/owner-revision';

export * from './lib/offer-detail';
