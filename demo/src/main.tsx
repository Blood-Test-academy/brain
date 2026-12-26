import React from 'react';
import { createRoot } from 'react-dom/client';
import { CertificateDocument } from '../../src/CertificateDocument';
import '../../src/styles.css';
import './site.css';
const sample = { certificateId:'BTA-DEMO-2026', candidateName:'Sample Candidate', skillTitle:'Clinical Laboratory Diagnostics', domainLabel:'Hematology', trackCode:'HEM-01', score:18, totalQuestions:20, percentage:90, gradeLabel:'Excellent', issuedAtIso:new Date().toISOString(), issuedDateFormatted:new Date().toLocaleDateString('en-IN') };
function App(){return <main className="site"><header className="hero"><div className="mark">✚</div><p className="eyebrow">BLOOD TEST ACADEMY</p><h1>Certificate Engine</h1><p className="lead">A separate certificate preview and document engine.</p><span className="demo-tag">LIVE DEMO · SAMPLE DATA ONLY</span></header><section className="preview"><CertificateDocument certificate={sample} academyName="Blood Test Academy"/></section><footer><strong>Blood Test Academy</strong><p>This is a public preview using sample data. It does not process payments or issue paid certificates.</p></footer></main>}
createRoot(document.getElementById('root')!).render(<App/>);