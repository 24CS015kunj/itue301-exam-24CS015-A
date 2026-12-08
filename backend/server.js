require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, globalErrorHandler } = require('./middleware/errorHandler');
const registerNotificationListener = require('./listeners/notificationListener');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// Register EventEmitter listeners
registerNotificationListener();

// Global middleware (strictly ordered)
app.use(requestLogger);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Health check route
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SwiftParcel API is running',
  });
});

// API v1 routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 404 and global error handlers
app.use(notFoundHandler);
app.use(globalErrorHandler);

const PORT = process.env.PORT || 5000;

// Start listening only after MongoDB is ready so requests never race the connection.
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SwiftParcel backend running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
