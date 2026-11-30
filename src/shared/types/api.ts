export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export type Role =
  | 'CANDIDATE'
  | 'HR'
  | 'COMPANY_ADMIN'
  | 'PLACEMENT_COORDINATOR'
  | 'PLATFORM_ADMIN';

export type ApplicationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'RESUBMISSION_REQUIRED'
  | 'SUSPENDED';

export type CandidateType = 'FRESHER' | 'EXPERIENCED';

export type DocumentStatus =
  | 'NOT_UPLOADED'
  | 'UPLOADED'
  | 'PENDING_REVIEW'
  | 'VERIFIED'
  | 'REJECTED'
  | 'RESUBMISSION_REQUIRED'
  | 'EXPIRED'
  | 'NOT_APPLICABLE';

export type DocumentType = string;

export type OfferStatus = 'OFFERED' | 'ACCEPTED' | 'DECLINED' | 'WITHDRAWN' | 'JOINED';

export type VerificationStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';

export type OrganizationStatus = 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'BLACKLISTED';

export type BlacklistTargetType = 'CANDIDATE' | 'HR' | 'COMPANY';

export type FraudReportStatus = 'OPEN' | 'UNDER_INVESTIGATION' | 'SUBSTANTIATED' | 'DISMISSED';

export type AppealStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthResponse {
  userId: number;
  publicUuid?: string;
  fullName: string;
  email: string;
  role: Role;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

export interface UserProfileResponse {
  userId: number;
  publicUuid?: string;
  fullName: string;
  email: string;
  role: Role;
  active: boolean;
  blacklisted: boolean;
  designation?: string;
  workEmail?: string;
  applicationStatus?: string;
  companyAuthorized?: boolean;
  canSearchCandidates?: boolean;
  canUploadOfferLetters?: boolean;
  organizationId?: number;
  organizationName?: string;
  organizationDomain?: string;
  organizationRegistrationNumber?: string;
  organizationStatus?: string;
  industry?: string;
  website?: string;
  companyPan?: string;
  gstNumber?: string;
  registeredAddress?: string;
  contactNumber?: string;
  personalEmail?: string;
  collegeName?: string;
  officialCollegeEmail?: string;
  employeeId?: string;
  coordinatorApplicationStatus?: string;
}

export interface UpdateMyProfileRequest {
  fullName: string;
  designation?: string;
  workEmail?: string;
  industry?: string;
  website?: string;
  companyPan?: string;
  gstNumber?: string;
  registeredAddress?: string;
  contactNumber?: string;
  personalEmail?: string;
  collegeName?: string;
  officialCollegeEmail?: string;
  employeeId?: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: Exclude<Role, 'PLATFORM_ADMIN'>;
  organizationId?: number;
  designation?: string;
  companyName?: string;
  companyDomain?: string;
  registrationNumber?: string;
  industry?: string;
  website?: string;
  companyPan?: string;
  gstNumber?: string;
  registeredAddress?: string;
  contactNumber?: string;
  personalEmail?: string;
  collegeName?: string;
  officialCollegeEmail?: string;
  employeeId?: string;
}

export interface OrganizationResponse {
  id: number;
  publicUuid?: string;
  name: string;
  domain: string;
  registrationNumber: string;
  industry: string;
  website?: string;
  companyPan?: string;
  gstNumber?: string;
  registeredAddress?: string;
  status: OrganizationStatus;
  createdAt: string;
}

export interface OfferResponse {
  id: number;
  publicUuid?: string;
  offerCode: string;
  candidateId: number;
  candidateName: string;
  candidateEmail: string;
  organizationId: number;
  organizationName: string;
  roleTitle: string;
  ctcAmount: number;
  fixedComponent: number;
  variableComponent: number;
  currency: string;
  workLocation: string;
  joiningDate: string;
  expiryDate: string;
  offerStatus: OfferStatus;
  verificationStatus: VerificationStatus;
  candidateSubmitted: boolean;
  externalCompanyName?: string;
  ocrExtractedText?: string;
  duplicateFlagged: boolean;
  suspiciousFlagged: boolean;
  fraudRiskScore: number;
  fraudRiskRemarks?: string;
  documentHash?: string;
  verificationRemarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OfferAuditLogResponse {
  id: number;
  actorName: string;
  actorRole: string;
  action: string;
  details: string;
  createdAt: string;
}

export interface CompanyCompensationSummary {
  organizationId: number;
  organizationName: string;
  roleTitle: string;
  verifiedOfferCount: number;
  minCtc: number;
  maxCtc: number;
  avgCtc: number;
  currency: string;
}

export interface TransparencyStatsResponse {
  totalVerifiedOffers: number;
  totalVerifiedOrganizations: number;
  companyRoleBenchmarks: CompanyCompensationSummary[];
}

export interface PlacementDashboardResponse {
  totalOffers: number;
  verifiedOffers: number;
  pendingVerificationOffers: number;
  rejectedOffers: number;
  duplicateFlaggedOffers: number;
  totalOpenFraudReports: number;
  activeBlacklistCount: number;
  offersByStatus: Record<string, number>;
}

export interface CandidateProfileResponse {
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  university?: string;
  degree?: string;
  graduationYear?: number;
  candidateType: CandidateType;
  applicationStatus: ApplicationStatus;
  allowHrOfferCountCheck: boolean;
  allowCompensationSharingDefault: boolean;
  blacklisted: boolean;
}

export interface ConsentResponse {
  id: number;
  candidateId: number;
  organizationId: number;
  organizationName: string;
  canViewOfferCount: boolean;
  canViewCompensation: boolean;
  expiresAt?: string;
}

export interface CandidateOfferCheckResponse {
  candidateEmail: string;
  holdsVerifiedOffer: boolean;
  verifiedOfferCount: number;
  compensationShared: boolean;
  authorizedOffers: Array<{
    offerCode: string;
    organizationName: string;
    roleTitle: string;
    ctcAmount: number;
    fixedComponent: number;
    variableComponent: number;
    currency: string;
    offerStatus: string;
  }>;
}

export interface DocumentChecklistItemResponse {
  documentType: DocumentType;
  displayName: string;
  required: boolean;
  currentStatus: DocumentStatus;
  currentDocumentId?: number;
  currentVersion: number;
  remarks?: string;
  rejectionReason?: string;
}

export interface VerificationDocumentResponse {
  id: number;
  ownerUserId: number;
  ownerName: string;
  targetRole: Role;
  documentType: DocumentType;
  documentDisplayName: string;
  versionNumber: number;
  currentVersion: boolean;
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
  sha256Hash: string;
  ocrExtractedText?: string;
  ocrExtractedFieldsJson?: string;
  ocrMismatchFlag: boolean;
  duplicateFlag: boolean;
  suspiciousFlag: boolean;
  flagReason?: string;
  status: DocumentStatus;
  remarks?: string;
  rejectionReason?: string;
  reviewedById?: number;
  reviewedByRole?: Role;
  reviewedAt?: string;
  expiresAt?: string;
  createdAt: string;
}

export interface VerificationAuditLogResponse {
  id: number;
  targetUserId: number;
  documentId?: number;
  actorId: number;
  actorName: string;
  actorRole: Role;
  action: string;
  previousStatus?: string;
  newStatus?: string;
  remarks?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface CoordinatorApplicationResponse {
  userId: number;
  fullName: string;
  email: string;
  contactNumber?: string;
  personalEmail?: string;
  collegeName?: string;
  officialCollegeEmail?: string;
  employeeId?: string;
  applicationStatus: ApplicationStatus;
  verificationRemarks?: string;
  rejectionReason?: string;
  documents: VerificationDocumentResponse[];
}

export interface HrApplicationResponse {
  userId: number;
  fullName: string;
  email: string;
  role: Role;
  organizationId?: number;
  organizationName?: string;
  organizationStatus?: string;
  designation?: string;
  applicationStatus: ApplicationStatus;
  verifiedHr: boolean;
  companyAuthorized: boolean;
  canSearchCandidates: boolean;
  canUploadOfferLetters: boolean;
  authorizationRemarks?: string;
  rejectionReason?: string;
  documents: VerificationDocumentResponse[];
}

export interface CandidateApplicationResponse {
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  university?: string;
  degree?: string;
  graduationYear?: number;
  candidateType: CandidateType;
  applicationStatus: ApplicationStatus;
  verificationRemarks?: string;
  rejectionReason?: string;
  documents: VerificationDocumentResponse[];
}

export interface FraudReportResponse {
  id: number;
  reportedById: number;
  reportedByName: string;
  offerId?: number;
  targetType: BlacklistTargetType;
  targetEntityId: number;
  reason: string;
  evidenceDetails?: string;
  status: FraudReportStatus;
  resolutionNotes?: string;
  createdAt: string;
}

export interface BlacklistEntryResponse {
  id: number;
  targetType: BlacklistTargetType;
  targetEntityId: number;
  targetLabel: string;
  fraudReportId?: number;
  reason: string;
  active: boolean;
  createdAt: string;
}

export interface AppealResponse {
  id: number;
  blacklistEntryId: number;
  submittedById: number;
  submittedByName: string;
  explanation: string;
  status: AppealStatus;
  decisionNotes?: string;
  createdAt: string;
}

export interface NotificationResponse {
  id: number;
  title: string;
  message: string;
  type?: string;
  read: boolean;
  createdAt: string;
}
