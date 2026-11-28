const express = require('express');
const http = require('http');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res) => {
  const proxy = http.request({
    hostname: 'rcp.ultaserver.com',
    port: 8016,
    path: req.url,
    method: 'GET',
    headers: {
      host: 'rcp.ultaserver.com:8016',
      'user-agent': 'Mozilla/5.0',
      'icy-metadata': '1',
      'connection': 'keep-alive',
      'cache-control': 'no-cache'
    },
  }, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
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
