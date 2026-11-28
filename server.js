const http = require('http');
const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') { res.writeHead(200); return res.end(); }

  const proxy = http.request({
    hostname: '142.4.217.230',
    port: 8016,
    path: '/',
    method: 'GET',
    headers: { 'User-Agent': 'Mozilla/5.0', 'Icy-MetaData': '1', 'Connection': 'keep-alive' }
  }, (proxyRes) => {
    const headers = { ...proxyRes.headers };
    headers['access-control-allow-origin'] = '*';
    delete headers['x-frame-options'];
    res.writeHead(proxyRes.statusCode, headers);
    proxyRes.pipe(res);
  });

  proxy.on('error', () => {
    if (!res.headersSent) res.writeHead(502);
    res.end('Relay error');
  });

  req.pipe(proxy);
});

server.listen(PORT, () => console.log('Relay running on ' + PORT));
