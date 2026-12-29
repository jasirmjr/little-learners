/** Message sent with a shared story. Receivers of the link land on the preview-only page. */
export function shareText(video) {
  const link = `${window.location.origin}/story/${video.id}`;
  return `Fun learning for little ones! Watch this story for LKG & UKG kids: "${video.title}"\n${link}`;
}

/** WhatsApp share link (text + link only) for a story. */
export const whatsappShareUrl = (video) => `https://wa.me/?text=${encodeURIComponent(shareText(video))}`;

/** Institute referral link: opens checkout with the institute code already applied. */
export const instituteLink = (code) => `${window.location.origin}/?institute=${encodeURIComponent(code)}`;

/** "3 min ago" style time for comments. */
export function timeAgo(value) {
  const s = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 1000));
  const units = [
    [31536000, 'y'],
    [2592000, 'mo'],
    [604800, 'w'],
    [86400, 'd'],
    [3600, 'h'],
    [60, 'm'],
  ];
  for (const [secs, label] of units) if (s >= secs) return `${Math.floor(s / secs)}${label}`;
  return 'now';
}
