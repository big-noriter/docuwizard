const express = require('express');
const app = express();
const port = 3002;

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Test server running' });
});

app.post('/api/analysis/table', (req, res) => {
  res.json({ 
    table: {
      headers: ['기술', '성능', '비용', '확장성'],
      rows: [
        ['React', '9', '7', '9'],
        ['Vue', '8', '9', '8'],
        ['Angular', '8', '6', '9']
      ]
    },
    message: 'Test data'
  });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Test server running on port ${port}`);
});