const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.REFRESH_SECRET || JWT_SECRET; // Use a different secret if possible

// Function to generate the short-lived Access Token
const generateAccessToken = (userId) => {
    // Expires in 15 minutes
    const token = jwt.sign({ userId, type: 'access' }, JWT_SECRET, { expiresIn: "15m" }); 
    return token;
};

// Function to generate the long-lived Refresh Token
const generateRefreshToken = (userId) => {
    // Expires in 7 days
    const token = jwt.sign({ userId, type: 'refresh' }, REFRESH_SECRET, { expiresIn: "7d" }); 
    return token;
};

// Function to verify Access Token
const getUserIdFromAccessToken = (token) => {
    const decodedToken = jwt.verify(token, JWT_SECRET);
    if (decodedToken.type !== 'access') throw new Error("Invalid token type");
    return decodedToken.userId;
};

// Function to verify Refresh Token
const getUserIdFromRefreshToken = (token) => {
    const decodedToken = jwt.verify(token, REFRESH_SECRET);
    if (decodedToken.type !== 'refresh') throw new Error("Invalid token type");
    return decodedToken.userId;
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    getUserIdFromAccessToken,
    getUserIdFromRefreshToken,
};