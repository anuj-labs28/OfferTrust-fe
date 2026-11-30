import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Building2,
  Eye,
  FileText,
  FileUp,
  GraduationCap,
  Pencil,
  RefreshCw,
  Save,
  ShieldCheck,
  UserCircle2,
  X,
} from 'lucide-react';
import { authApi, verificationApi } from '@/shared/api/endpoints';
import { useAuth, getRoleLabel } from '@/features/auth/AuthContext';
import { useToast } from '@/shared/components/ToastContext';
import { extractApiError } from '@/shared/api/client';
import { Card, Modal, Skeleton, StatusBadge } from '@/shared/components/ui';
import { OcrDocumentDrawer } from '@/features/verification/OcrDocumentDrawer';
import type { DocumentType, VerificationDocumentResponse } from '@/shared/types/api';

export const MyProfilePage: React.FC = () => {
  const { updateUserFullName } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['my-auth-profile'],
    queryFn: authApi.getMyProfile,
    retry: 1,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [companyPan, setCompanyPan] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [registeredAddress, setRegisteredAddress] = useState('');

  const [contactNumber, setContactNumber] = useState('');
  const [personalEmail, setPersonalEmail] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [officialCollegeEmail, setOfficialCollegeEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');

  const [uploadType, setUploadType] = useState<DocumentType | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [inspectDoc, setInspectDoc] = useState<VerificationDocumentResponse | null>(null);

  const hasKycChecklist = Boolean(profile && profile.role !== 'PLATFORM_ADMIN');
  const { data: checklist = [] } = useQuery({
    queryKey: ['my-checklist'],
    queryFn: verificationApi.getMyChecklist,
    enabled: hasKycChecklist,
  });
  const { data: myDocs = [] } = useQuery({
    queryKey: ['my-documents'],
    queryFn: verificationApi.getMyDocuments,
    enabled: hasKycChecklist,
  });
  const docById = new Map(myDocs.map((d) => [d.id, d]));

  const uploadDocMutation = useMutation({
    mutationFn: async () => {
      if (!uploadType || !selectedFile) throw new Error('Select a document file');
      return verificationApi.uploadDocument(uploadType, selectedFile);
    },
    onSuccess: () => {
      toast.success('Document uploaded', 'Your KYC document has been updated for review.');
      setUploadType(null);
      setSelectedFile(null);
      queryClient.invalidateQueries({ queryKey: ['my-checklist'] });
      queryClient.invalidateQueries({ queryKey: ['my-documents'] });
    },
    onError: (err) => toast.error('Upload failed', extractApiError(err)),
  });

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName || '');
    setDesignation(profile.designation || '');
    setWorkEmail(profile.workEmail || '');
    setIndustry(profile.industry || '');
    setWebsite(profile.website || '');
    setCompanyPan(profile.companyPan || '');
    setGstNumber(profile.gstNumber || '');
    setRegisteredAddress(profile.registeredAddress || '');
    setContactNumber(profile.contactNumber || '');
    setPersonalEmail(profile.personalEmail || '');
    setCollegeName(profile.collegeName || '');
    setOfficialCollegeEmail(profile.officialCollegeEmail || '');
    setEmployeeId(profile.employeeId || '');
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: () =>
      authApi.updateMyProfile({
        fullName: fullName.trim(),
        designation: designation.trim() || undefined,
        workEmail: workEmail.trim() || undefined,
        industry: industry.trim() || undefined,
        website: website.trim() || undefined,
        companyPan: companyPan.trim() || undefined,
        gstNumber: gstNumber.trim() || undefined,
        registeredAddress: registeredAddress.trim() || undefined,
        contactNumber: contactNumber.trim() || undefined,
        personalEmail: personalEmail.trim() || undefined,
        collegeName: collegeName.trim() || undefined,
        officialCollegeEmail: officialCollegeEmail.trim() || undefined,
        employeeId: employeeId.trim() || undefined,
      }),
    onSuccess: (updated) => {
      updateUserFullName(updated.fullName);
      queryClient.setQueryData(['my-auth-profile'], updated);
      setIsEditing(false);
      toast.success('Profile updated', 'Your changes have been saved to the database.');
    },
    onError: (err) => toast.error('Update failed', extractApiError(err)),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">My Profile</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            View your verified identity details and update your account information.
          </p>
        </div>
        <Card className="border-amber-200 bg-amber-50 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-amber-900">Unable to load profile</h3>
              <p className="text-xs text-amber-800 mt-1">
                {error ? extractApiError(error) : 'Profile data could not be loaded.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </Card>
      </div>
    );
  }

  const isHrOrCompanyAdmin = profile.role === 'HR' || profile.role === 'COMPANY_ADMIN';
  const isCompanyAdmin = profile.role === 'COMPANY_ADMIN';
  const isCoordinator = profile.role === 'PLACEMENT_COORDINATOR';

  const handleCancelEdit = () => {
    setFullName(profile.fullName || '');
    setDesignation(profile.designation || '');
    setWorkEmail(profile.workEmail || '');
    setIndustry(profile.industry || '');
    setWebsite(profile.website || '');
    setCompanyPan(profile.companyPan || '');
    setGstNumber(profile.gstNumber || '');
    setRegisteredAddress(profile.registeredAddress || '');
    setContactNumber(profile.contactNumber || '');
    setPersonalEmail(profile.personalEmail || '');
    setCollegeName(profile.collegeName || '');
    setOfficialCollegeEmail(profile.officialCollegeEmail || '');
    setEmployeeId(profile.employeeId || '');
    setIsEditing(false);
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">My Profile</h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-1">
            View your verified identity details and update your account information.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors"
            >
              <Pencil className="w-4 h-4 text-orange-600" />
              Edit Profile
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={updateMutation.isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-sm font-semibold transition-colors"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                type="submit"
                form="my-profile-form"
                disabled={updateMutation.isPending}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                <Save className="w-4 h-4" />
                {updateMutation.isPending ? 'Updating...' : 'Update'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Account Identity Summary */}
      <Card className="space-y-5 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 flex items-center justify-center shrink-0">
              <UserCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{profile.fullName}</h2>
              <p className="text-sm text-slate-500">{profile.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
              {getRoleLabel(profile.role)}
            </span>
            <StatusBadge status={profile.blacklisted ? 'BLACKLISTED' : profile.active ? 'VERIFIED' : 'SUSPENDED'} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div>
            <span className="text-xs text-slate-500 block mb-0.5">Security UUID</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 break-all">
              {profile.publicUuid || `USR-${profile.userId}`}
            </span>
          </div>
          {isHrOrCompanyAdmin && profile.organizationName && (
            <div>
              <span className="text-xs text-slate-500 block mb-0.5">Organization</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {profile.organizationName} · {profile.organizationDomain}
              </span>
            </div>
          )}
          {isCoordinator && profile.coordinatorApplicationStatus && (
            <div>
              <span className="text-slate-500 block">Coordinator KYC Status</span>
              <div className="mt-1">
                <StatusBadge status={profile.coordinatorApplicationStatus} />
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Editable Form */}
      <Card>
        <form
          id="my-profile-form"
          onSubmit={(e) => {
            e.preventDefault();
            updateMutation.mutate();
          }}
        >
          <fieldset disabled={!isEditing} className="space-y-5 disabled:opacity-90">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <ShieldCheck className="w-4 h-4 text-orange-600" />
            Account Details
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-fullname" className="block text-xs font-semibold text-slate-600 mb-1">
                Full Name *
              </label>
              <input
                id="profile-fullname"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Registered Email</label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm"
              />
            </div>
          </div>

          {isHrOrCompanyAdmin && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Building2 className="w-4 h-4 text-orange-600" />
                {isCompanyAdmin ? 'Company & Role Details' : 'HR Role Details'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {profile.organizationName && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
                      <input
                        type="text"
                        disabled
                        value={profile.organizationName}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Official Domain</label>
                      <input
                        type="text"
                        disabled
                        value={profile.organizationDomain || ''}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm"
                      />
                    </div>
                    {profile.organizationRegistrationNumber && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          CIN / Registration No.
                        </label>
                        <input
                          type="text"
                          disabled
                          value={profile.organizationRegistrationNumber}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm"
                        />
                      </div>
                    )}
                  </>
                )}
                <div>
                  <label htmlFor="profile-designation" className="block text-xs font-semibold text-slate-600 mb-1">
                    Designation
                  </label>
                  <input
                    id="profile-designation"
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Talent Acquisition Lead"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="profile-work-email" className="block text-xs font-semibold text-slate-600 mb-1">
                    Work Email
                  </label>
                  <input
                    id="profile-work-email"
                    type="email"
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              {isCompanyAdmin && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Industry</label>
                    <input
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="Software & IT Services"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Website</label>
                    <input
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://company.com"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Company PAN</label>
                    <input
                      type="text"
                      value={companyPan}
                      onChange={(e) => setCompanyPan(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">GST Number</label>
                    <input
                      type="text"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Registered Address</label>
                    <input
                      type="text"
                      value={registeredAddress}
                      onChange={(e) => setRegisteredAddress(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {isCoordinator && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <GraduationCap className="w-4 h-4 text-orange-600" />
                Placement Coordinator Details
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">College / University</label>
                  <input
                    type="text"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Employee ID</label>
                  <input
                    type="text"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Number</label>
                  <input
                    type="text"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Official College Email</label>
                  <input
                    type="email"
                    value={officialCollegeEmail}
                    onChange={(e) => setOfficialCollegeEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Personal Email</label>
                  <input
                    type="email"
                    value={personalEmail}
                    onChange={(e) => setPersonalEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
            </div>
          )}
          </fieldset>
        </form>
      </Card>

      {/* KYC Documents Section */}
      {hasKycChecklist && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <FileText className="w-4 h-4 text-orange-600" />
              KYC Documents &amp; Verification
            </div>
            <span className="text-xs text-slate-500">
              {isEditing
                ? 'Click Upload / Update on any document to submit a new version.'
                : 'Click Edit Profile above to upload or update your KYC documents.'}
            </span>
          </div>

          {checklist.length === 0 ? (
            <p className="text-xs text-slate-500">No KYC document checklist items found.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {checklist.map((item) => {
                const doc = item.currentDocumentId ? docById.get(item.currentDocumentId) : undefined;
                return (
                  <div
                    key={item.documentType}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {item.displayName}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <StatusBadge status={item.currentStatus} />
                        <span className="text-[10px] font-semibold text-slate-500">
                          {item.required ? 'Required' : 'Optional'}
                          {item.currentVersion > 0 ? ` · v${item.currentVersion}` : ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {doc && (
                        <button
                          type="button"
                          onClick={() => setInspectDoc(doc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700"
                        >
                          <Eye className="w-3 h-3" /> OCR
                        </button>
                      )}
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => setUploadType(item.documentType)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-semibold"
                        >
                          <FileUp className="w-3 h-3" />
                          {doc ? 'Update' : 'Upload'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {/* Upload KYC Document Modal */}
      <Modal
        open={Boolean(uploadType)}
        onClose={() => {
          setUploadType(null);
          setSelectedFile(null);
        }}
        title="Upload KYC Document"
        subtitle={uploadType ? uploadType.replace(/_/g, ' ') : ''}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            uploadDocMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Document File (PDF / PNG / JPG) *
            </label>
            <input
              type="file"
              required
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-600"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setUploadType(null);
                setSelectedFile(null);
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadDocMutation.isPending}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold"
            >
              {uploadDocMutation.isPending ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </form>
      </Modal>

      <OcrDocumentDrawer document={inspectDoc} onClose={() => setInspectDoc(null)} />
    </div>
  );
};
