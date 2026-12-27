import React, { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { createRoot } from 'react-dom/client';
import { CertificateDocument } from '../../src/CertificateDocument';
import { buildCertificateVerifyUrl, decodeCertificateVerifyToken, generateCertificateId } from '../../src/registry';
import type { IssuedCertificate } from '../../src/types';
import '../../src/styles.css';
import './site.css';

const SUPABASE_URL = 'https://moyabjkzbvmbbmhzocyl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_z64_PjvocqLs7c6qycelOg_NPz7Bg8Q';

async function saveCertificateToRegistry(cert: IssuedCertificate): Promise<void> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/certificates`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ certificate_id: cert.certificateId, candidate_name: cert.candidateName, skill_title: cert.skillTitle, domain_label: cert.domainLabel, track_code: cert.trackCode, score: cert.score, total_questions: cert.totalQuestions, percentage: cert.percentage, grade_label: cert.gradeLabel, issued_at: cert.issuedAtIso, issued_date: cert.issuedDateFormatted, affiliation: cert.affiliation || '', role: cert.role || '' })
  });
  if (!response.ok) throw new Error(await response.text() || 'Registry save failed');
}

function App() {
  const today = new Date().toISOString().slice(0, 10);
  const params = new URLSearchParams(window.location.search);
  const verifyId = params.get('verify') || '';
  const token = params.get('d') || '';
  const verifiedCertificate = useMemo(
    () => verifyId && token ? decodeCertificateVerifyToken(verifyId, token) : null,
    [verifyId, token]
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState('Clinical Laboratory Diagnostics');
  const [domain, setDomain] = useState('Hematology');
  const [score, setScore] = useState('18');
  const [total, setTotal] = useState('20');
  const [date, setDate] = useState(today);
  const [certificate, setCertificate] = useState<IssuedCertificate | null>(null);
  const verifyCertRef = useRef<HTMLDivElement>(null);
  const [downloadBusy, setDownloadBusy] = useState(false);

  const makeCertificate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const earned = Number(score);
    const possible = Number(total);
    if (!name.trim() || !course.trim() || !Number.isFinite(earned) || !Number.isFinite(possible) || possible < 1 || earned < 0 || earned > possible) {
      alert('Please enter valid details. Score must be between 0 and total questions.');
      return;
    }
    const percentage = Math.round((earned / possible) * 100);
    const issued = new Date(date + 'T12:00:00');
    const cert: IssuedCertificate = {
      certificateId: generateCertificateId('BTA'),
      candidateName: name.trim(),
      email: email.trim(),
      affiliation: '',
      role: '',
      skillTitle: course.trim(),
      domainLabel: domain.trim() || 'General',
      trackCode: 'BTA',
      score: earned,
      totalQuestions: possible,
      percentage,
      gradeLabel: percentage >= 90 ? 'Passed with Distinction' : percentage >= 80 ? 'Passed with Merit' : 'Certified Competency',
      issuedAtIso: issued.toISOString(),
      issuedDateFormatted: issued.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    };
    const verifyTab = window.open('about:blank', '_blank');
    try {
      await saveCertificateToRegistry(cert);
      setCertificate(cert);
      const certificateUrl = buildCertificateVerifyUrl(cert);
      if (verifyTab) verifyTab.location.href = certificateUrl;
      else window.location.href = certificateUrl;
    } catch (error) {
      if (verifyTab) verifyTab.close();
      alert('Certificate could not be saved to shared verification registry. ' + (error instanceof Error ? error.message : ''));
    }
  };

  const downloadVerifiedCertificate = async () => {
    if (!verifyCertRef.current || downloadBusy) return;
    setDownloadBusy(true);
    try {
      const dataUrl = await toPng(verifyCertRef.current, { cacheBust: true, pixelRatio: 2, backgroundColor: '#fff', width: 920, height: 640 });
      const link = document.createElement('a');
      const safeName = (verifiedCertificate?.candidateName || 'candidate').replace(/[^a-z0-9]+/gi, '_') || 'candidate';
      link.download = 'BloodTestAcademy_' + safeName + '.png';
      link.href = dataUrl;
      link.click();
    } catch {
      alert('Certificate download failed. Please use Print / Save PDF.');
    } finally {
      setDownloadBusy(false);
    }
  };

  if (verifyId) return <main className="site">
    <header className="hero"><div className="mark">✚</div><p className="eyebrow">BLOOD TEST ACADEMY</p><h1>Certificate Verification</h1></header>
    {verifiedCertificate ? <section className="verify-panel">
      <div className="verified"><strong>✓ Certificate details loaded</strong><span>Certificate ID: {verifiedCertificate.certificateId}</span></div>
      <div className="preview" ref={verifyCertRef}><CertificateDocument certificate={verifiedCertificate} academyName="Blood Test Academy" /></div>
      <div className="certificate-actions"><button type="button" onClick={downloadVerifiedCertificate} disabled={downloadBusy}>{downloadBusy ? "Preparing…" : "Download Certificate"}</button><button type="button" className="print-button" onClick={() => window.print()}>Print / Save PDF</button></div>
      <p className="notice">Main Website verification checks this certificate ID against the shared registry.</p>
    </section> : <section className="form-panel"><h2>Certificate could not be read</h2><p>Please check the QR code or certificate link.</p></section>}
    <footer><a href={window.location.origin + window.location.pathname}>Open Certificate Generator</a></footer>
  </main>;

  return <main className="site">
    <header className="hero">
      <div className="mark">✚</div>
      <p className="eyebrow">BLOOD TEST ACADEMY</p>
      <h1>Certificate Generator</h1>
      <p className="lead">Enter student and assessment details to create a certificate with a scannable verification QR.</p>
    </header>
    <section className="form-panel">
      <h2>Certificate Details</h2>
      <form onSubmit={makeCertificate}>
        <label>Student full name<input required value={name} onChange={e => setName(e.target.value)} placeholder="Enter student name" /></label>
        <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="student@example.com" /></label>
        <label>Course name<input required value={course} onChange={e => setCourse(e.target.value)} /></label>
        <label>Domain / Subject<input value={domain} onChange={e => setDomain(e.target.value)} /></label>
        <div className="field-row">
          <label>Marks scored<input required type="number" min="0" value={score} onChange={e => setScore(e.target.value)} /></label>
          <label>Total questions<input required type="number" min="1" value={total} onChange={e => setTotal(e.target.value)} /></label>
        </div>
        <label>Certificate issue date<input required type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
        <button type="submit">Generate Certificate</button>
      </form>
    </section>
    {certificate && <section className="result">
      <div className="result-head"><div><h2>Certificate Preview</h2><p className="cert-id">ID: {certificate.certificateId}</p></div><button type="button" className="print-button" onClick={() => window.print()}>Print / Save PDF</button></div>
      <div className="preview"><CertificateDocument certificate={certificate} academyName="Blood Test Academy" /></div>
      <p className="notice">QR code ko mobile se scan karne par public verification page khulega aur yahi certificate details dikhenge.</p>
    </section>}
    <footer><strong>Blood Test Academy</strong><p>Certificate records are shared with the Main Website verification registry.</p></footer>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App />);
