import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface MetaEntry {
  title: string;
  description: string;
}

const DEFAULT_META: MetaEntry = {
  title: 'OfferTrust — Transparent & Verified Recruitment Offer Portal',
  description:
    'Verify job offer letters in seconds with SHA-256 cryptographic proof, 4-tier KYC verification, consent-gated privacy, and fraud detection.',
};

const ROUTE_META: Record<string, MetaEntry> = {
  '/': {
    title: 'Verify Offer Letter | OfferTrust',
    description:
      'Instantly verify any recruitment offer code with cryptographic SHA-256 hash checks, CTC breakdown, and automated fraud risk scoring.',
  },
  '/transparency': {
    title: 'Transparency & Salary Benchmarks | OfferTrust',
    description:
      'Explore anonymized, zero-PII Min, Avg, and Max compensation benchmarks across verified employers and roles.',
  },
  '/organizations': {
    title: 'Verified Companies Directory | OfferTrust',
    description:
      'Browse KYC-verified employers authorized to issue tamper-proof digital offer letters on OfferTrust.',
  },
  '/login': {
    title: 'Sign In | OfferTrust',
    description:
      'Sign in to your OfferTrust Candidate, HR Recruiter, Company Admin, Placement Coordinator, or Platform Admin workspace.',
  },
  '/register': {
    title: 'Create Account | OfferTrust',
    description:
      'Register on OfferTrust as a Candidate, HR Recruiter, Company Admin (with new company onboarding), or Placement Coordinator.',
  },
  '/candidate': {
    title: 'My Offers | Candidate Portal — OfferTrust',
    description: 'View, upload, verify, and accept your cryptographically signed job offers.',
  },
  '/candidate/verification': {
    title: 'KYC & Documents | Candidate Portal — OfferTrust',
    description: 'Upload and track your candidate KYC documents with SHA-256 integrity and OCR verification.',
  },
  '/candidate/profile': {
    title: 'Profile & Privacy | Candidate Portal — OfferTrust',
    description: 'Manage your candidate profile and consent-gated HR visibility preferences.',
  },
  '/candidate/fraud': {
    title: 'Fraud & Appeals | Candidate Portal — OfferTrust',
    description: 'Report suspicious offers and manage blacklist appeal requests.',
  },
  '/hr': {
    title: 'Organization Offers | HR Portal — OfferTrust',
    description: 'Issue official offer letters and track candidate acceptance and verification status.',
  },
  '/hr/check-candidate': {
    title: 'Check Candidate | HR Portal — OfferTrust',
    description: 'Verify candidate active offer counts with explicit candidate consent.',
  },
  '/hr/candidates': {
    title: 'Verify Candidates | HR Portal — OfferTrust',
    description: 'Review candidate KYC documents and OCR extraction results.',
  },
  '/hr/verification': {
    title: 'My HR Documents | HR Portal — OfferTrust',
    description: 'Upload and manage your HR identity and employment verification documents.',
  },
  '/hr/profile': {
    title: 'My Profile | HR Portal — OfferTrust',
    description: 'View and update your HR Recruiter account details.',
  },
  '/hr/fraud': {
    title: 'Fraud & Appeals | HR Portal — OfferTrust',
    description: 'Report fraudulent activity or submit compliance appeals.',
  },
  '/company-admin': {
    title: 'Authorize HRs | Company Admin — OfferTrust',
    description: 'Approve company HR recruiters and manage candidate search and offer issuance permissions.',
  },
  '/company-admin/offers': {
    title: 'Company Offers | Company Admin — OfferTrust',
    description: 'Monitor and manage all official offer letters issued by your organization.',
  },
  '/company-admin/candidates': {
    title: 'Verify Candidates | Company Admin — OfferTrust',
    description: 'Review candidate KYC documents and verification status.',
  },
  '/company-admin/check-candidate': {
    title: 'Check Candidate | Company Admin — OfferTrust',
    description: 'Perform consent-gated candidate offer checks.',
  },
  '/company-admin/verification': {
    title: 'My KYC Docs | Company Admin — OfferTrust',
    description: 'Upload corporate KYC documents for Placement Coordinator and Platform Admin verification.',
  },
  '/company-admin/profile': {
    title: 'My Profile | Company Admin — OfferTrust',
    description: 'View and update your Company Admin and organization profile details.',
  },
  '/company-admin/fraud': {
    title: 'Fraud & Appeals | Company Admin — OfferTrust',
    description: 'Track fraud reports and submit organization compliance appeals.',
  },
  '/coordinator': {
    title: 'Analytics Overview | Placement Coordinator — OfferTrust',
    description: 'Monitor placement analytics, verification pipelines, and fraud trends.',
  },
  '/coordinator/company-hr': {
    title: 'Verify Company & HR | Placement Coordinator — OfferTrust',
    description: 'Review Company Admin and HR KYC applications after company authorization.',
  },
  '/coordinator/organizations': {
    title: 'Organizations | Placement Coordinator — OfferTrust',
    description: 'Verify pending organizations and inspect corporate KYC status.',
  },
  '/coordinator/verification': {
    title: 'My Coordinator Docs | Placement Coordinator — OfferTrust',
    description: 'Upload and track your Placement Coordinator KYC documents.',
  },
  '/coordinator/profile': {
    title: 'My Profile | Placement Coordinator — OfferTrust',
    description: 'View and update your Placement Coordinator profile and college details.',
  },
  '/coordinator/fraud': {
    title: 'Fraud Reports | Placement Coordinator — OfferTrust',
    description: 'Investigate duplicate offer alerts and recruitment fraud reports.',
  },
  '/admin': {
    title: 'Platform Analytics | Super Admin — OfferTrust',
    description: 'Global platform analytics, fraud metrics, and verification oversight.',
  },
  '/admin/coordinators': {
    title: 'Verify Coordinators | Super Admin — OfferTrust',
    description: 'Review and approve Placement Coordinator applications and KYC documents.',
  },
  '/admin/organizations': {
    title: 'Organizations | Super Admin — OfferTrust',
    description: 'Verify, suspend, or blacklist registered companies across the platform.',
  },
  '/admin/profile': {
    title: 'My Profile | Super Admin — OfferTrust',
    description: 'View and update your Platform Super Admin account details.',
  },
  '/admin/fraud': {
    title: 'Fraud & Blacklist | Super Admin — OfferTrust',
    description: 'Substantiate fraud reports, manage blacklists, and resolve compliance appeals.',
  },
};

function setMetaTag(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.content = content;
}

export const RouteMeta: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = ROUTE_META[pathname] ?? DEFAULT_META;
    document.title = meta.title;
    setMetaTag('meta[name="description"]', meta.description);
    setMetaTag('meta[property="og:title"]', meta.title);
    setMetaTag('meta[property="og:description"]', meta.description);
    setMetaTag('meta[name="twitter:title"]', meta.title);
    setMetaTag('meta[name="twitter:description"]', meta.description);
  }, [pathname]);

  return null;
};
