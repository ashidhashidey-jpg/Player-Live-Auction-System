/**
 * Turns a raw User-Agent string into a short human-readable label like
 * "Chrome on Windows" or "Safari on iPhone", for the active-sessions page.
 * Deliberately simple (regex-based) rather than pulling in a full UA-parsing
 * dependency — good enough for a device list, not meant to be exhaustive.
 */
const parseDeviceLabel = (userAgent = '') => {
  if (!userAgent) return 'Unknown device';

  let os = 'Unknown OS';
  if (/windows/i.test(userAgent)) os = 'Windows';
  else if (/iphone/i.test(userAgent)) os = 'iPhone';
  else if (/ipad/i.test(userAgent)) os = 'iPad';
  else if (/mac os/i.test(userAgent)) os = 'macOS';
  else if (/android/i.test(userAgent)) os = 'Android';
  else if (/linux/i.test(userAgent)) os = 'Linux';

  let browser = 'Unknown Browser';
  if (/edg\//i.test(userAgent)) browser = 'Edge';
  else if (/chrome\//i.test(userAgent) && !/edg\//i.test(userAgent)) browser = 'Chrome';
  else if (/firefox\//i.test(userAgent)) browser = 'Firefox';
  else if (/safari\//i.test(userAgent) && !/chrome\//i.test(userAgent)) browser = 'Safari';
  else if (/postman/i.test(userAgent)) browser = 'Postman';

  return `${browser} on ${os}`;
};

module.exports = { parseDeviceLabel };
