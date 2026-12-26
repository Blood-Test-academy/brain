export interface IssuedCertificate {
  certificateId: string;
  candidateName: string;
  email?: string;
  affiliation?: string;
  role?: string;
  skillTitle: string;
  domainLabel: string;
  trackCode: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  gradeLabel: string;
  issuedAtIso: string;
  issuedDateFormatted: string;
}

export interface CertificateEngineProps {
  certificate: IssuedCertificate;
  /** Must be set only after payment is verified by your trusted backend/provider API. */
  paymentVerified: boolean;
  /** Called when a user asks to pay. The host application owns the checkout flow. */
  onRequestPayment: () => void;
  /** Optional public verification URL. Defaults to current page URL with encoded certificate data. */
  verificationBaseUrl?: string;
  /** Optional academy name displayed on the certificate. */
  academyName?: string;
}
