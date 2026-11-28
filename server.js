const express = require('express');
const http = require('http');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res) => {
  const options = {
    hostname: 'rcp.ultaserver.com',
    port: 8016,
    path: '/',
    method: 'GET',
    headers: {
      host: 'rcp.ultaserver.com:8016',
      'user-agent': 'Mozilla/5.0',
      'icy-metadata': '1',
      'connection': 'keep-alive',
      'cache-control': 'no-cache'
    },
  };

  const proxy = http.request(options, (proxyRes) => {
    // اذا السيرفر حاول يعمل تحويل، منمنعه
    if (proxyRes.statusCode === 301 || proxyRes.statusCode === 302) {
      res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Access-Control-Allow-Origin': '*' });
      proxyRes.pipe(res);
      return;
    }
    res.writeHead(proxyRes.statusCode, {
      ...proxyRes.headers,
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*'
    });
    proxyRes.pipe(res);
  });

  proxy.on('error', (err) => {
    res.status(500).send('Relay error: ' + err.message);
  });

  req.pipe(proxy);
});

app.listen(PORT, () => {
  console.log('Relay running on port ' + PORT);
});
