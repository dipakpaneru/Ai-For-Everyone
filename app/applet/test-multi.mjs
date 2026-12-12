import http from 'http';

const data = JSON.stringify({
  contents: [
    { role: 'user', parts: [{ text: 'hello' }] },
    { role: 'model', parts: [{ text: 'Hello! How can I assist you today?' }] },
    { role: 'user', parts: [{ text: 'i need a problem for my office accounting' }] },
    { role: 'model', parts: [{ text: 'Okay here is a problem...' }] },
    { role: 'user', parts: [{ text: 'can we do another one?' }] }
  ]
});

const req = http.request({
  hostname: '127.0.0.1',
  port: 3000,
  path: '/api/ask',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
}, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  res.setEncoding('utf8');
  res.on('data', (chunk) => {
    console.log(`BODY: ${chunk}`);
  });
});

req.on('error', (e) => {
  console.error(`problem with request: ${e.message}`);
});

req.write(data);
req.end();
