const http = require('http');
const PORT = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  const proxy = http.request({
    hostname: 'rcp.ultaserver.com',
    port: 8016,
    path: '/stream/1',
    method: 'GET',
    headers: {
      host: 'rcp.ultaserver.com:8016',
      'user-agent': 'WinampMPEG/5.0',
      'Accept': '*/*',
      'icy-metadata': '1'
    }
  }, (proxyRes) => {
    res.writeHead(200, {
      'Content-Type': 'audio/mpeg',
      'Access-Control-Allow-Origin': '*'
    });
    proxyRes.pipe(res);
  });
  proxy.on('error', (e) => {
    res.writeHead(500);
    res.end('Relay error: ' + e.message);
  });
  req.pipe(proxy);
});
server.listen(PORT, () => console.log('Relay running on ' + PORT));
