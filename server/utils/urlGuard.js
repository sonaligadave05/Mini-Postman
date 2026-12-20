const dns = require('dns').promises;
const net = require('net');

const isPrivateIp = (ip) => {
  ip = ip.replace(/^::ffff:/i, ''); // IPv4 written inside IPv6
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 || a === 10 || a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  }
  const v = ip.toLowerCase();
  return v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80');
};

// Throws an error with status 400 if the URL is not safe to call
exports.assertSafeUrl = async (rawUrl) => {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw Object.assign(new Error('Invalid URL'), { status: 400 });
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw Object.assign(new Error('Only http and https URLs are allowed'), { status: 400 });
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, ''); // remove [] around IPv6
  const addresses = net.isIP(host)
    ? [{ address: host }]
    : await dns.lookup(host, { all: true }).catch(() => {
        throw Object.assign(new Error('Could not resolve host'), { status: 400 });
      });

  if (addresses.some((a) => isPrivateIp(a.address))) {
    throw Object.assign(new Error('Requests to private or local addresses are blocked'), { status: 400 });
  }
};