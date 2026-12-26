import React, { useMemo } from 'react';
import QRCode from 'qrcode';
import type { IssuedCertificate } from './types';
import { buildCertificateVerifyUrl } from './registry';

export interface CertificateDocumentProps {
  certificate: IssuedCertificate;
  certRef?: React.RefObject<HTMLDivElement | null>;
  verificationBaseUrl?: string;
  academyName?: string;
}

function buildQrSvg(url: string): { size: number; path: string } {
  const qr = QRCode.create(url, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const data = qr.modules.data;
  const parts: string[] = [];
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (data[row * size + col]) parts.push(`M${col},${row}h1v1h-1z`);
    }
  }
  return { size, path: parts.join('') };
}

export const CertificateDocument: React.FC<CertificateDocumentProps> = ({
  certificate, certRef, verificationBaseUrl, academyName = 'Blood Test Academy'
}) => {
  const verifyUrl = useMemo(
    () => buildCertificateVerifyUrl(certificate, verificationBaseUrl),
    [certificate, verificationBaseUrl]
  );
  const qr = useMemo(() => buildQrSvg(verifyUrl), [verifyUrl]);

  return (
    <article ref={certRef} className="bta-cert">
      <div className="bta-cert__frame" />
      <header className="bta-cert__header">
        <div className="bta-cert__brand">
          <div className="bta-cert__crest" aria-hidden="true">✚</div>
          <div>
            <strong>{academyName}</strong>
            <span>Clinical Diagnostics &amp; Laboratory Competency</span>
          </div>
        </div>
        <div className="bta-cert__id"><small>Credential ID</small><b>{certificate.certificateId}</b></div>
      </header>
      <section className="bta-cert__body">
        <p className="bta-cert__eyebrow">Certificate of Clinical Competency</p>
        <p className="bta-cert__intro">This credential is proudly awarded to</p>
        <h1>{certificate.candidateName}</h1>
        {(certificate.role || certificate.affiliation) && (
          <p className="bta-cert__affiliation">{[certificate.role, certificate.affiliation].filter(Boolean).join(' · ')}</p>
        )}
        <p className="bta-cert__description">
          for successfully passing the standardized online clinical diagnostics evaluation and demonstrating knowledge in
        </p>
        <h2>{certificate.skillTitle}</h2>
        <p className="bta-cert__stats">
          <span>Domain: {certificate.domainLabel}</span>
          <span>Score: {certificate.score}/{certificate.totalQuestions} ({certificate.percentage}%)</span>
          <span>Standing: {certificate.gradeLabel}</span>
        </p>
      </section>
      <footer className="bta-cert__footer">
        <div className="bta-cert__date"><b>{certificate.issuedDateFormatted}</b><small>Date of Issuance</small></div>
        <div className="bta-cert__seal" aria-label="Verified seal"><span>✓</span><small>Verified Seal</small></div>
        <div className="bta-cert__sign"><span className="bta-cert__signature" aria-label="Signature style name">R. K. Verma</span><b>Dr. R. K. Verma, MD</b><small>Academic Director · Pathology</small></div>
        <div className="bta-cert__qr">
          <svg width="88" height="88" viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`} shapeRendering="crispEdges" role="img" aria-label={`Verification QR for ${certificate.certificateId}`}>
            <rect x="-2" y="-2" width={qr.size + 4} height={qr.size + 4} fill="#fff" />
            <path d={qr.path} fill="#0f172a" />
          </svg>
          <small>Scan to Verify</small>
        </div>
      </footer>
    </article>
  );
};