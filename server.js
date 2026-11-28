const http = require('http');
const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS, SOURCE, HEAD');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

  const proxy = http.request({
    hostname: 'rcp.ultaserver.com',
    port: 8016,
    path: req.url,
    method: req.method,
    headers: { ...req.headers, host: 'rcp.ultaserver.com:8016', connection: 'keep-alive' }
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
