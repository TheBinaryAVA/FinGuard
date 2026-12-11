process.env.NODE_ENV = "test";
process.env.PORT = "4000";
process.env.CLIENT_ORIGIN = "http://localhost:5173";
process.env.MONGODB_URI = "mongodb://localhost:27017/budgetbuddy-test";
process.env.JWT_ACCESS_SECRET = "test-access-secret-at-least-32-characters";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-at-least-32-chars";
process.env.AES_256_GCM_KEY = "0".repeat(64);
process.env.TOTP_ENCRYPTION_KEY = "1".repeat(64);
