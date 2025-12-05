const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Import routes
const aiRoutes = require('./routes/ai');
const listRoutes = require('./routes/list');
const purchaseRoutes = require('./routes/purchase');

app.use('/api/ai', aiRoutes);
app.use('/api/list', listRoutes);
app.use('/api/purchase', purchaseRoutes);

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`🎄 Christmas List Server running on port ${PORT}`);
  console.log(`📝 Visit http://localhost:${PORT} to access your list`);
});
