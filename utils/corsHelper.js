// CORS Helper for Backend Configuration
// Add this to your backend CORS configuration

const allowedOrigins = [
  'http://localhost:3000',    // Original frontend
  'http://localhost:8081',    // Expo web default port
  'http://localhost:8082',    // Expo web alternate port
  'http://localhost:8083',    // Expo web alternate port
  'http://localhost:19006',   // Expo web legacy port
  'exp://localhost:19000',    // Expo development
  'exp://127.0.0.1:19000',   // Expo development
];

// For your backend server, update CORS configuration to:
module.exports = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    // Allow any localhost port for development
    if (origin && origin.includes('localhost')) {
      return callback(null, true);
    }
    
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};