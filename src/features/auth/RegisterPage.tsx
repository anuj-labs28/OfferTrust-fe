import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, ArrowRight, Building2, GraduationCap, User, Eye, EyeOff } from 'lucide-react';
import { useAuth, getRoleHomePath } from './AuthContext';
import { candidateApi, publicApi } from '@/shared/api/endpoints';
import { useToast } from '@/shared/components/ToastContext';
import { ThemeToggle } from '@/shared/components/ThemeContext';
import { extractApiError } from '@/shared/api/client';
import type { CandidateType, RegisterRequest } from '@/shared/types/api';

type SelfRegisterRole = RegisterRequest['role'];

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState<SelfRegisterRole>('CANDIDATE');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Candidate optional profile fields (saved via PUT /api/v1/candidates/me right after register)
  const [candidateType, setCandidateType] = useState<CandidateType>('FRESHER');
  const [phone, setPhone] = useState('');
  const [university, setUniversity] = useState('');
  const [degree, setDegree] = useState('');
  const [graduationYear, setGraduationYear] = useState('');

  // HR / COMPANY_ADMIN fields
  const [organizationId, setOrganizationId] = useState('');
  const [manualOrgId, setManualOrgId] = useState('');
  const [useManualOrg, setUseManualOrg] = useState(false);
  const [designation, setDesignation] = useState('');

  // PLACEMENT_COORDINATOR fields
  const [contactNumber, setContactNumber] = useState('');
  const [personalEmail, setPersonalEmail] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [officialCollegeEmail, setOfficialCollegeEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: verifiedOrgs = [] } = useQuery({
    queryKey: ['verified-organizations'],
    queryFn: publicApi.getVerifiedOrganizations,
    enabled: role === 'HR' || role === 'COMPANY_ADMIN',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const payload: RegisterRequest = {
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      };
      if (role === 'HR' || role === 'COMPANY_ADMIN') {
        const chosenOrgId = useManualOrg ? Number(manualOrgId) : Number(organizationId);
        if (!chosenOrgId) {
          toast.error('Organization required', 'Please select or enter a valid Organization ID.');
          setLoading(false);
          return;
        }
        payload.organizationId = chosenOrgId;
        if (designation.trim()) payload.designation = designation.trim();
      }
      if (role === 'PLACEMENT_COORDINATOR') {
        if (contactNumber.trim()) payload.contactNumber = contactNumber.trim();
        if (personalEmail.trim()) payload.personalEmail = personalEmail.trim();
        if (collegeName.trim()) payload.collegeName = collegeName.trim();
        if (officialCollegeEmail.trim()) payload.officialCollegeEmail = officialCollegeEmail.trim();
        if (employeeId.trim()) payload.employeeId = employeeId.trim();
      }

      const auth = await register(payload);

      // If Candidate provided profile details during registration, persist them immediately
      if (
        role === 'CANDIDATE' &&
        (phone.trim() || university.trim() || degree.trim() || graduationYear || candidateType !== 'FRESHER')
      ) {
        try {
          await candidateApi.updateProfile({
            phone: phone.trim() || undefined,
            university: university.trim() || undefined,
            degree: degree.trim() || undefined,
            graduationYear: graduationYear ? Number(graduationYear) : undefined,
            candidateType,
            allowHrOfferCountCheck: true,
            allowCompensationSharingDefault: false,
          });
        } catch {
          // Non-blocking: account is created, user can still update profile in /candidate/profile
        }
      }

      toast.success('Account created!', `Welcome to OfferTrust, ${auth.fullName}`);
      navigate(getRoleHomePath(auth.role), { replace: true });
    } catch (err) {
      const msg = extractApiError(err);
      setErrorMsg(msg);
      toast.error('Registration failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-emerald-50/30 dark:from-slate-950 dark:via-indigo-950/30 dark:to-slate-950 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="fixed top-4 right-4 z-30">
        <ThemeToggle />
      </div>
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Offer<span className="text-indigo-600 dark:text-indigo-400">Trust</span>
          </span>
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Create your OfferTrust account</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Select your stakeholder role and complete your details</p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="elevated-card p-7">
          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
              {errorMsg}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Account Role *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { value: 'CANDIDATE', label: 'Candidate' },
                    { value: 'HR', label: 'HR Recruiter' },
                    { value: 'COMPANY_ADMIN', label: 'Company Admin' },
                    { value: 'PLACEMENT_COORDINATOR', label: 'Coordinator' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setRole(item.value)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                      role === item.value
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Patel"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* CANDIDATE Profile Details */}
            {role === 'CANDIDATE' && (
              <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-100 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-900">
                  <User className="w-4 h-4 text-sky-600" />
                  Candidate Profile Details
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Candidate Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['FRESHER', 'EXPERIENCED'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setCandidateType(t)}
                        className={`py-1.5 rounded-xl text-xs font-semibold border ${
                          candidateType === t
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      University / College
                    </label>
                    <input
                      type="text"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="NIT Surat"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Degree</label>
                    <input
                      type="text"
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      placeholder="B.Tech Computer Science"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Graduation Year
                    </label>
                    <input
                      type="number"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="2026"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* HR / COMPANY_ADMIN Details */}
            {(role === 'HR' || role === 'COMPANY_ADMIN') && (
              <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    Organization Details (Required for {role.replace(/_/g, ' ')})
                  </div>
                  <button
                    type="button"
                    onClick={() => setUseManualOrg((v) => !v)}
                    className="text-[11px] font-semibold text-indigo-600 hover:underline"
                  >
                    {useManualOrg ? 'Select from Verified List' : 'Enter Org ID Manually'}
                  </button>
                </div>

                {useManualOrg ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Organization ID *
                    </label>
                    <input
                      type="number"
                      required
                      value={manualOrgId}
                      onChange={(e) => setManualOrgId(e.target.value)}
                      placeholder="e.g. 1"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Select Verified Organization *
                    </label>
                    <select
                      required
                      value={organizationId}
                      onChange={(e) => setOrganizationId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    >
                      <option value="">Choose an organization...</option>
                      {verifiedOrgs.map((org) => (
                        <option key={org.id} value={org.id}>
                          {org.name} ({org.domain}) — ID #{org.id}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="Talent Acquisition Lead"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              </div>
            )}

            {/* PLACEMENT_COORDINATOR Details */}
            {role === 'PLACEMENT_COORDINATOR' && (
              <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-100 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                  <GraduationCap className="w-4 h-4 text-amber-700" />
                  Campus Placement Coordinator Details
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      College Name
                    </label>
                    <input
                      type="text"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="NIT Surat"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Employee ID
                    </label>
                    <input
                      type="text"
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      placeholder="TPO-101"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Official College Email
                    </label>
                    <input
                      type="email"
                      value={officialCollegeEmail}
                      onChange={(e) => setOfficialCollegeEmail(e.target.value)}
                      placeholder="tpo@college.edu"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Contact Number
                    </label>
                    <input
                      type="text"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Personal Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={personalEmail}
                    onChange={(e) => setPersonalEmail(e.target.value)}
                    placeholder="personal@gmail.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              {loading ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
