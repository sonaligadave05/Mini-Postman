const axios = require('axios');
const { assertSafeUrl } = require('../utils/urlGuard');

exports.sendRequest = async (req, res) => {
  const { method, url, headers = {}, params = {}, body } = req.body;

  await assertSafeUrl(url);

  const start = Date.now();
  try {
    const response = await axios.request({
      method,
      url,
      headers,
      params,
      data: body,
      timeout: 10000,               // 10 seconds
      maxRedirects: 0,              // redirects could point to private IPs
      maxContentLength: 1024 * 1024, // 1 MB
      validateStatus: () => true,   // 404/500 from the target are valid results, not errors
      transformResponse: [(d) => d], // keep raw text, we parse it ourselves
    });

    const raw = typeof response.data === 'string' ? response.data : String(response.data ?? '');
    let data = raw;
    try {
      data = JSON.parse(raw);
    } catch {
      /* not JSON, keep as text */
    }

    res.json({
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      data,
      timeMs: Date.now() - start,
      sizeBytes: Buffer.byteLength(raw),
    });
  } catch (err) {
    const message =
      err.code === 'ECONNABORTED' ? 'Request timed out after 10 seconds'
      : err.code === 'ENOTFOUND' ? 'Host not found'
      : err.code === 'ECONNREFUSED' ? 'Connection refused by the target server'
      : `Request failed: ${err.message}`;
    res.status(502).json({ message });
  }
};