import type { IssuedCertificate } from './types';

export function generateCertificateId(trackCode: string, date = new Date()): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const suffix = Array.from({ length: 5 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join('');
  return `BTA-${trackCode.toUpperCase()}-${date.getFullYear()}-${suffix}`;
}

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): string {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function buildCertificateVerifyUrl(
  certificate: IssuedCertificate,
  baseUrl = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : ''
): string {
  const payload = {
    i: certificate.certificateId,
    n: certificate.candidateName,
    s: certificate.skillTitle,
    dl: certificate.domainLabel,
    tc: certificate.trackCode,
    sc: certificate.score,
    tq: certificate.totalQuestions,
    p: certificate.percentage,
    g: certificate.gradeLabel,
    dt: certificate.issuedDateFormatted,
    a: certificate.affiliation ?? '',
    r: certificate.role ?? ''
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  return `${baseUrl}?verify=${encodeURIComponent(certificate.certificateId)}&d=${encoded}`;
}

export function decodeCertificateVerifyToken(verifyId: string, token: string): IssuedCertificate | null {
  try {
    const data = JSON.parse(fromBase64Url(token)) as Record<string, unknown>;
    if (typeof data.i !== 'string' || typeof data.n !== 'string' ||
        typeof data.s !== 'string' || data.i.toUpperCase() !== verifyId.trim().toUpperCase()) {
      return null;
    }
    return {
      certificateId: data.i,
      candidateName: data.n,
      email: '',
      affiliation: typeof data.a === 'string' ? data.a : '',
      role: typeof data.r === 'string' ? data.r : '',
      skillTitle: data.s,
      domainLabel: typeof data.dl === 'string' ? data.dl : '',
      trackCode: typeof data.tc === 'string' ? data.tc : '',
      score: typeof data.sc === 'number' ? data.sc : 0,
      totalQuestions: typeof data.tq === 'number' ? data.tq : 0,
      percentage: typeof data.p === 'number' ? data.p : 0,
      gradeLabel: typeof data.g === 'string' ? data.g : '',
      issuedAtIso: '',
      issuedDateFormatted: typeof data.dt === 'string' ? data.dt : ''
    };
  } catch {
    return null;
  }
}
