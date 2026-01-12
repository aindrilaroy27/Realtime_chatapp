const { getUserIdFromAccessToken } = require("../config/jwtProvider"); // ✅ Import the NEW function name
const User = require("../models/user");
const wrapAsync = require("./wrapAsync");

const authorization = wrapAsync(async (req, res, next) => {
    // 1. Check if token exists
    const token = req.headers.authorization?.split(" ")[1];
    
    if (!token) {
        return res.status(401).json({ message: "Token missing. Please log in." });
    }

    try {
        // 2. Verify token using the NEW function
        const userId = getUserIdFromAccessToken(token); 
        
        if (!userId) {
             return res.status(401).json({ message: "Invalid token payload" });
        }

        // 3. Attach user to request
        req.user = await User.findById(userId).select("-password");
        
        if (!req.user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        next();
    } catch (error) {
        // Handle Token Expiration specifically
        if (error.name === 'TokenExpiredError') {
             return res.status(401).json({ message: "Access Token expired" });
        }
        return res.status(401).json({ message: "Invalid Access Token" });
    }
});

module.exports = { authorization };