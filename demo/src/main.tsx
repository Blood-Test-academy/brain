import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CertificateDocument } from '../../src/CertificateDocument';
import type { IssuedCertificate } from '../../src/types';
import '../../src/styles.css';
import './site.css';

function App() {
  const today = new Date().toISOString().slice(0, 10);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState('Clinical Laboratory Diagnostics');
  const [domain, setDomain] = useState('Hematology');
  const [score, setScore] = useState('18');
  const [total, setTotal] = useState('20');
  const [date, setDate] = useState(today);
  const [certificate, setCertificate] = useState<IssuedCertificate | null>(null);

  const makeCertificate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const earned = Number(score);
    const possible = Number(total);
    if (!name.trim() || !course.trim() || !Number.isFinite(earned) || !Number.isFinite(possible) || possible < 1 || earned < 0 || earned > possible) {
      alert('Please enter valid details. Score must be between 0 and total questions.');
      return;
    }
    const percentage = Math.round((earned / possible) * 100);
    const issued = new Date(date + 'T12:00:00');
    setCertificate({
      certificateId: 'BTA-' + Date.now().toString().slice(-8),
      candidateName: name.trim(),
      email: email.trim(),
      skillTitle: course.trim(),
      domainLabel: domain.trim() || 'General',
      trackCode: 'BTA-GEN',
      score: earned,
      totalQuestions: possible,
      percentage,
      gradeLabel: percentage >= 85 ? 'Excellent' : percentage >= 70 ? 'Very Good' : percentage >= 50 ? 'Good' : 'Completed',
      issuedAtIso: issued.toISOString(),
      issuedDateFormatted: issued.toLocaleDateString('en-IN')
    });
  };

  return <main className="site">
    <header className="hero">
      <div className="mark">✚</div>
      <p className="eyebrow">BLOOD TEST ACADEMY</p>
      <h1>Certificate Generator</h1>
      <p className="lead">Enter student and assessment details to preview a certificate.</p>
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
        <button type="submit">Generate Certificate Preview</button>
      </form>
    </section>
    {certificate && <section className="result">
      <div className="result-head"><h2>Certificate Preview</h2><button type="button" className="print-button" onClick={() => window.print()}>Print / Save PDF</button></div>
      <div className="preview"><CertificateDocument certificate={certificate} academyName="Blood Test Academy" /></div>
    </section>}
    <footer><strong>Blood Test Academy</strong><p>Preview tool only. This public demo does not verify payments or issue an authenticated paid certificate.</p></footer>
  </main>;
}
createRoot(document.getElementById('root')!).render(<App />);
