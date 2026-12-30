export interface Sig { name: string; role: string; business: string; phone: string; email: string; web: string; license: string; line: string; color: string }
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const COLORS = [['#1d4ed8', 'Blue'], ['#15803d', 'Green'], ['#b91c1c', 'Red'], ['#c2410c', 'Orange'], ['#1f2937', 'Dark gray']] as const;

/** Email apps only understand old-style HTML, so this is a small table with inline styles. */
export function signatureHtml(s: Sig) {
  const color = COLORS.some(([c]) => c === s.color) ? s.color : COLORS[0][0];
  const web = s.web.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
  const link = (href: string, text: string) => `<a href="${esc(href)}" style="color:${color};text-decoration:none">${esc(text)}</a>`;
  const contact = [s.phone.trim() && link(`tel:${s.phone.replace(/[^\d+]/g, '')}`, s.phone.trim()), s.email.trim() && link(`mailto:${s.email.trim()}`, s.email.trim()), web && link(`https://${web}`, web)].filter(Boolean);
  const row = (html: string, style = '') => `<div style="${style}">${html}</div>`;
  const body = [
    s.name.trim() && row(esc(s.name.trim()), 'font-size:17px;font-weight:bold;color:#111827'),
    (s.role.trim() || s.business.trim()) && row([s.role, s.business].map((x) => x.trim()).filter(Boolean).map(esc).join(', '), 'color:#374151'),
    contact.length && row(contact.join(' &nbsp;|&nbsp; '), 'margin-top:6px'),
    s.license.trim() && row(`License ${esc(s.license.trim())}`, 'color:#6b7280;font-size:13px;margin-top:4px'),
    s.line.trim() && row(esc(s.line.trim()), 'color:#374151;margin-top:6px'),
  ].filter(Boolean).join('');
  return body ? `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse"><tr><td style="border-left:4px solid ${color};padding:2px 0 2px 14px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.45">${body}</td></tr></table>` : '';
}
