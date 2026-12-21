const dns = require('dns').promises;
const net = require('net');

// Address ranges that must never be reachable through the proxy
const blocked = new net.BlockList();
[
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16],
  ['198.18.0.0', 15], ['224.0.0.0', 4], ['240.0.0.0', 4],
].forEach(([ip, bits]) => blocked.addSubnet(ip, bits, 'ipv4'));
blocked.addAddress('::', 'ipv6');
blocked.addAddress('::1', 'ipv6');
blocked.addSubnet('fc00::', 7, 'ipv6');
blocked.addSubnet('fe80::', 10, 'ipv6');

const isPrivateIp = (ip) => blocked.check(ip, net.isIPv6(ip) ? 'ipv6' : 'ipv4');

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