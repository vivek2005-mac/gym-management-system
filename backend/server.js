const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const planRoutes = require('./routes/planRoutes');
const logRoutes = require('./routes/logRoutes');

const app = express();

app.use(cors());
app.use(express.json());

db.getConnection()
  .then((conn) => {
    console.log('MySQL Connected successfully');
    conn.release();
  })
  .catch((err) => {
    console.error('MySQL Connection failed:', err.message);
  });

app.use('/api/auth', authRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/logs', logRoutes);

app.get('/', (req, res) => {
  res.send('Gym Management API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
