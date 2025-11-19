const express = require('express');
const path = require('path');
const app = express();
app.use(express.static(path.join(__dirname, 'src')));
app.get('/health', (req, res) => res.json({ok:true}));
const port = process.env.PORT || 3001;
app.listen(port, ()=> console.log('Baseline server running on', port));
