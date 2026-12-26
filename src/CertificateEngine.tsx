import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import type { CertificateEngineProps } from './types';
import { CertificateDocument } from './CertificateDocument';
import './styles.css';

export const CertificateEngine: React.FC<CertificateEngineProps> = ({
  certificate, paymentVerified, onRequestPayment, verificationBaseUrl, academyName
}) => {
  const certRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const downloadPng = async () => {
    if (!paymentVerified || !certRef.current || busy) return;
    setBusy(true);
    setError('');
    try {
      const dataUrl = await toPng(certRef.current, {
        cacheBust: true, pixelRatio: 2, backgroundColor: '#fff',
        width: 920, height: 640
      });
      const link = document.createElement('a');
      const safeName = certificate.candidateName.replace(/[^a-z0-9]+/gi, '_') || 'candidate';
      link.download = `BloodTestAcademy_${certificate.trackCode}_${safeName}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setError('Certificate export failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const printPdf = () => {
    if (paymentVerified) window.print();
  };

  return (
    <section className="bta-engine">
      {!paymentVerified && (
        <div className="bta-engine__payment">
          <h2>Your certificate is ready</h2>
          <p>Score: <strong>{certificate.score}/{certificate.totalQuestions} ({certificate.percentage}%)</strong></p>
          <p>Pay to unlock your certificate download.</p>
          <button type="button" onClick={onRequestPayment}>Pay for Certificate</button>
        </div>
      )}
      <div className={paymentVerified ? '' : 'bta-engine__locked'}>
        <CertificateDocument
          certificate={certificate}
          certRef={certRef}
          verificationBaseUrl={verificationBaseUrl}
          academyName={academyName}
        />
      </div>
      {paymentVerified ? (
        <div className="bta-engine__actions">
          <button type="button" disabled={busy} onClick={downloadPng}>{busy ? 'Preparing…' : 'Download PNG'}</button>
          <button type="button" onClick={printPdf}>Save as PDF</button>
        </div>
      ) : (
        <p className="bta-engine__notice">Downloads unlock after verified payment.</p>
      )}
      {error && <p role="alert" className="bta-engine__error">{error}</p>}
    </section>
  );
};
