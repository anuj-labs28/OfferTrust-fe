import { apiClient } from './client';
import type {
  ApiResponse,
  AppealResponse,
  ApplicationStatus,
  AuthResponse,
  BlacklistEntryResponse,
  BlacklistTargetType,
  CandidateApplicationResponse,
  CandidateOfferCheckResponse,
  CandidateProfileResponse,
  CandidateType,
  ConsentResponse,
  CoordinatorApplicationResponse,
  DocumentChecklistItemResponse,
  DocumentStatus,
  DocumentType,
  FraudReportResponse,
  FraudReportStatus,
  HrApplicationResponse,
  NotificationResponse,
  OfferAuditLogResponse,
  OfferResponse,
  OfferStatus,
  OrganizationResponse,
  OrganizationStatus,
  PlacementDashboardResponse,
  RegisterRequest,
  TransparencyStatsResponse,
  UpdateMyProfileRequest,
  UserProfileResponse,
  VerificationAuditLogResponse,
  VerificationDocumentResponse,
  VerificationStatus,
} from '@/shared/types/api';

// ==================== AUTH ====================
export const authApi = {
  login: async (payload: { email: string; password: string }) => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/api/v1/auth/login', payload);
    return res.data.data;
  },
  register: async (payload: RegisterRequest) => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/api/v1/auth/register', payload);
    return res.data.data;
  },
  refresh: async (refreshToken: string) => {
    const res = await apiClient.post<ApiResponse<AuthResponse>>('/api/v1/auth/refresh', { refreshToken });
    return res.data.data;
  },
  getMyProfile: async () => {
    const res = await apiClient.get<ApiResponse<UserProfileResponse>>('/api/v1/auth/me');
    return res.data.data;
  },
  updateMyProfile: async (payload: UpdateMyProfileRequest) => {
    const res = await apiClient.put<ApiResponse<UserProfileResponse>>('/api/v1/auth/me', payload);
    return res.data.data;
  },
};

// ==================== PUBLIC & DASHBOARD ====================
export const publicApi = {
  verifyOfferCode: async (offerCode: string) => {
    const res = await apiClient.get<ApiResponse<OfferResponse>>(
      `/api/v1/offers/verify-code/${encodeURIComponent(offerCode.trim())}`
    );
    return res.data.data;
  },
  getPublicTransparency: async () => {
    const res = await apiClient.get<ApiResponse<TransparencyStatsResponse>>(
      '/api/v1/dashboard/transparency/public'
    );
    return res.data.data;
  },
  getVerifiedOrganizations: async () => {
    const res = await apiClient.get<ApiResponse<OrganizationResponse[]>>(
      '/api/v1/organizations/verified'
    );
    return res.data.data;
  },
  getAdminDashboard: async () => {
    const res = await apiClient.get<ApiResponse<PlacementDashboardResponse>>('/api/v1/dashboard/admin');
    return res.data.data;
  },
};

// ==================== CANDIDATE ====================
export const candidateApi = {
  getProfile: async () => {
    const res = await apiClient.get<ApiResponse<CandidateProfileResponse>>('/api/v1/candidates/me');
    return res.data.data;
  },
  updateProfile: async (payload: {
    phone?: string;
    university?: string;
    degree?: string;
    graduationYear?: number;
    nationalId?: string;
    candidateType: CandidateType;
    allowHrOfferCountCheck: boolean;
    allowCompensationSharingDefault: boolean;
  }) => {
    const res = await apiClient.put<ApiResponse<CandidateProfileResponse>>('/api/v1/candidates/me', payload);
    return res.data.data;
  },
  getConsents: async () => {
    const res = await apiClient.get<ApiResponse<ConsentResponse[]>>('/api/v1/candidates/me/consents');
    return res.data.data;
  },
  upsertConsent: async (payload: {
    organizationId: number;
    canViewOfferCount: boolean;
    canViewCompensation: boolean;
    expiresAt?: string;
  }) => {
    const res = await apiClient.post<ApiResponse<ConsentResponse>>('/api/v1/candidates/me/consents', payload);
    return res.data.data;
  },
};

// ==================== OFFERS ====================
export const offersApi = {
  getMyOffers: async () => {
    const res = await apiClient.get<ApiResponse<OfferResponse[]>>('/api/v1/offers/my-offers');
    return res.data.data;
  },
  uploadCandidateOffer: async (
    offer: {
      organizationId: number;
      externalCompanyName?: string;
      roleTitle?: string;
      ctcAmount?: number;
      fixedComponent?: number;
      variableComponent?: number;
      currency?: string;
      workLocation?: string;
      joiningDate?: string;
      expiryDate?: string;
    },
    document: File
  ) => {
    const formData = new FormData();
    formData.append('offer', new Blob([JSON.stringify(offer)], { type: 'application/json' }));
    formData.append('document', document);
    const res = await apiClient.post<ApiResponse<OfferResponse>>('/api/v1/offers/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
  updateStatus: async (offerId: number, payload: { offerStatus: OfferStatus; remarks?: string }) => {
    const res = await apiClient.patch<ApiResponse<OfferResponse>>(
      `/api/v1/offers/${offerId}/status`,
      payload
    );
    return res.data.data;
  },
  getAuditTrail: async (offerId: number) => {
    const res = await apiClient.get<ApiResponse<OfferAuditLogResponse[]>>(
      `/api/v1/offers/${offerId}/audit-trail`
    );
    return res.data.data;
  },
  getOrganizationOffers: async () => {
    const res = await apiClient.get<ApiResponse<OfferResponse[]>>('/api/v1/offers/organization');
    return res.data.data;
  },
  issueOffer: async (
    offer: {
      candidateEmail: string;
      roleTitle: string;
      ctcAmount: number;
      fixedComponent: number;
      variableComponent: number;
      currency: string;
      workLocation: string;
      joiningDate: string;
      expiryDate: string;
    },
    document?: File | null
  ) => {
    const formData = new FormData();
    formData.append('offer', new Blob([JSON.stringify(offer)], { type: 'application/json' }));
    if (document) {
      formData.append('document', document);
    }
    const res = await apiClient.post<ApiResponse<OfferResponse>>('/api/v1/offers/issue', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
  verifyOffer: async (
    offerId: number,
    payload: { verificationStatus: VerificationStatus; remarks?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<OfferResponse>>(
      `/api/v1/offers/${offerId}/verify`,
      payload
    );
    return res.data.data;
  },
  checkCandidate: async (candidateEmail: string) => {
    const res = await apiClient.get<ApiResponse<CandidateOfferCheckResponse>>(
      '/api/v1/offers/hr/check-candidate',
      { params: { candidateEmail } }
    );
    return res.data.data;
  },
};

// ==================== ORGANIZATIONS ====================
export const organizationsApi = {
  createOrganization: async (payload: {
    name: string;
    domain: string;
    registrationNumber: string;
    industry: string;
    website?: string;
    companyPan?: string;
    gstNumber?: string;
    registeredAddress?: string;
  }) => {
    const res = await apiClient.post<ApiResponse<OrganizationResponse>>('/api/v1/organizations', payload);
    return res.data.data;
  },
  getAllOrganizations: async () => {
    const res = await apiClient.get<ApiResponse<OrganizationResponse[]>>('/api/v1/organizations');
    return res.data.data;
  },
  verifyOrganization: async (organizationId: number, status: OrganizationStatus) => {
    const res = await apiClient.patch<ApiResponse<OrganizationResponse>>(
      `/api/v1/organizations/${organizationId}/verify`,
      { status }
    );
    return res.data.data;
  },
  verifyHrLegacy: async (hrUserId: number, verified: boolean) => {
    const res = await apiClient.patch<ApiResponse<unknown>>(
      `/api/v1/organizations/hr/${hrUserId}/verify`,
      null,
      { params: { verified } }
    );
    return res.data.data;
  },
};

// ==================== VERIFICATION WORKFLOW ====================
export const verificationApi = {
  // Self-service
  getMyChecklist: async () => {
    const res = await apiClient.get<ApiResponse<DocumentChecklistItemResponse[]>>(
      '/api/v1/verification/checklist'
    );
    return res.data.data;
  },
  uploadDocument: async (documentType: DocumentType, file: File, expiresAt?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    const params: Record<string, string> = { documentType };
    if (expiresAt) params.expiresAt = expiresAt;
    const res = await apiClient.post<ApiResponse<VerificationDocumentResponse>>(
      '/api/v1/verification/documents',
      formData,
      {
        params,
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return res.data.data;
  },
  getMyDocuments: async () => {
    const res = await apiClient.get<ApiResponse<VerificationDocumentResponse[]>>(
      '/api/v1/verification/documents/my'
    );
    return res.data.data;
  },
  getDocumentVersions: async (targetUserId: number, documentType: DocumentType) => {
    const res = await apiClient.get<ApiResponse<VerificationDocumentResponse[]>>(
      `/api/v1/verification/users/${targetUserId}/documents/${documentType}/versions`
    );
    return res.data.data;
  },
  getAuditHistory: async (targetUserId: number) => {
    const res = await apiClient.get<ApiResponse<VerificationAuditLogResponse[]>>(
      `/api/v1/verification/users/${targetUserId}/audit-history`
    );
    return res.data.data;
  },

  // Tier 1: Platform Admin -> Coordinators
  getCoordinators: async () => {
    const res = await apiClient.get<ApiResponse<CoordinatorApplicationResponse[]>>(
      '/api/v1/verification/admin/coordinators'
    );
    return res.data.data;
  },
  reviewCoordinatorDocument: async (
    documentId: number,
    payload: { status: DocumentStatus; remarks?: string; rejectionReason?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<VerificationDocumentResponse>>(
      `/api/v1/verification/admin/coordinators/documents/${documentId}/review`,
      payload
    );
    return res.data.data;
  },
  reviewCoordinatorApplication: async (
    coordinatorUserId: number,
    payload: { status: ApplicationStatus; remarks?: string; rejectionReason?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<CoordinatorApplicationResponse>>(
      `/api/v1/verification/admin/coordinators/${coordinatorUserId}/review`,
      payload
    );
    return res.data.data;
  },

  // Tier 2: Coordinator -> Company Admin & HR
  getCompanyAdminAndHr: async () => {
    const res = await apiClient.get<ApiResponse<HrApplicationResponse[]>>(
      '/api/v1/verification/coordinator/company-hr'
    );
    return res.data.data;
  },
  reviewCompanyOrHrDocument: async (
    documentId: number,
    payload: { status: DocumentStatus; remarks?: string; rejectionReason?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<VerificationDocumentResponse>>(
      `/api/v1/verification/coordinator/documents/${documentId}/review`,
      payload
    );
    return res.data.data;
  },
  reviewCompanyOrHrApplication: async (
    targetUserId: number,
    payload: { status: ApplicationStatus; remarks?: string; rejectionReason?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<HrApplicationResponse>>(
      `/api/v1/verification/coordinator/users/${targetUserId}/review`,
      payload
    );
    return res.data.data;
  },

  // Tier 3: Company Admin -> Authorize Own HR
  getCompanyHrs: async () => {
    const res = await apiClient.get<ApiResponse<HrApplicationResponse[]>>(
      '/api/v1/verification/company-admin/hrs'
    );
    return res.data.data;
  },
  authorizeCompanyHr: async (
    hrUserId: number,
    payload: {
      companyAuthorized: boolean;
      canSearchCandidates: boolean;
      canUploadOfferLetters: boolean;
      remarks?: string;
      rejectionReason?: string;
    }
  ) => {
    const res = await apiClient.patch<ApiResponse<HrApplicationResponse>>(
      `/api/v1/verification/company-admin/hrs/${hrUserId}/authorize`,
      payload
    );
    return res.data.data;
  },

  // Tier 4: HR / Company Admin -> Candidates
  getCandidates: async () => {
    const res = await apiClient.get<ApiResponse<CandidateApplicationResponse[]>>(
      '/api/v1/verification/hr/candidates'
    );
    return res.data.data;
  },
  getCandidateDetail: async (candidateUserId: number) => {
    const res = await apiClient.get<ApiResponse<CandidateApplicationResponse>>(
      `/api/v1/verification/hr/candidates/${candidateUserId}`
    );
    return res.data.data;
  },
  reviewCandidateDocument: async (
    documentId: number,
    payload: { status: DocumentStatus; remarks?: string; rejectionReason?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<VerificationDocumentResponse>>(
      `/api/v1/verification/hr/candidates/documents/${documentId}/review`,
      payload
    );
    return res.data.data;
  },
  reviewCandidateApplication: async (
    candidateUserId: number,
    payload: { status: ApplicationStatus; remarks?: string; rejectionReason?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<CandidateApplicationResponse>>(
      `/api/v1/verification/hr/candidates/${candidateUserId}/review`,
      payload
    );
    return res.data.data;
  },
};

// ==================== FRAUD & BLACKLIST ====================
export const fraudApi = {
  submitReport: async (payload: {
    offerId?: number;
    targetType: BlacklistTargetType;
    targetEntityId: number;
    reason: string;
    evidenceDetails?: string;
  }) => {
    const res = await apiClient.post<ApiResponse<FraudReportResponse>>('/api/v1/fraud/reports', payload);
    return res.data.data;
  },
  getReports: async () => {
    const res = await apiClient.get<ApiResponse<FraudReportResponse[]>>('/api/v1/fraud/reports');
    return res.data.data;
  },
  reviewReport: async (
    reportId: number,
    payload: { status: FraudReportStatus; blacklistTarget: boolean; resolutionNotes?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<FraudReportResponse>>(
      `/api/v1/fraud/reports/${reportId}/review`,
      payload
    );
    return res.data.data;
  },
  getBlacklist: async () => {
    const res = await apiClient.get<ApiResponse<BlacklistEntryResponse[]>>('/api/v1/fraud/blacklist');
    return res.data.data;
  },
  submitAppeal: async (payload: { blacklistEntryId: number; explanation: string }) => {
    const res = await apiClient.post<ApiResponse<AppealResponse>>('/api/v1/fraud/appeals', payload);
    return res.data.data;
  },
  reviewAppeal: async (
    appealId: number,
    payload: { status: 'PENDING' | 'APPROVED' | 'REJECTED'; decisionNotes?: string }
  ) => {
    const res = await apiClient.patch<ApiResponse<AppealResponse>>(
      `/api/v1/fraud/appeals/${appealId}/review`,
      payload
    );
    return res.data.data;
  },
};

// ==================== NOTIFICATIONS ====================
export const notificationsApi = {
  getAll: async () => {
    const res = await apiClient.get<ApiResponse<NotificationResponse[]>>('/api/v1/notifications');
    return res.data.data;
  },
  getUnreadCount: async () => {
    const res = await apiClient.get<ApiResponse<{ unreadCount: number } | number>>(
      '/api/v1/notifications/unread-count'
    );
    const data = res.data.data;
    return typeof data === 'number' ? data : data?.unreadCount ?? 0;
  },
  markAsRead: async (notificationId: number) => {
    const res = await apiClient.patch<ApiResponse<NotificationResponse>>(
      `/api/v1/notifications/${notificationId}/read`
    );
    return res.data.data;
  },
};
