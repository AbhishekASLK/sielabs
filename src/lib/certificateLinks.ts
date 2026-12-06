// Client-safe helpers for sharing an issued certificate.

export function certificateUrl(credentialId: string, origin?: string) {
  const base = origin || (typeof window !== 'undefined' ? window.location.origin : 'https://sielabs.org');
  return `${base}/certificate?id=${credentialId}`;
}

/** LinkedIn "Add licence or certification" form, pre-filled. */
export function linkedInAddUrl(cert: { programName: string; credentialId: string; issuedAt: string }, origin?: string) {
  const d = new Date(cert.issuedAt);
  const params = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: cert.programName,
    organizationName: 'SieLabs',
    issueYear: String(d.getFullYear()),
    issueMonth: String(d.getMonth() + 1),
    certUrl: certificateUrl(cert.credentialId, origin),
    certId: cert.credentialId,
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

export function formatIssueDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatIssueMonth(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}
