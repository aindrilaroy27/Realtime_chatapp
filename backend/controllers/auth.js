const User = require("../models/user");
const bcrypt = require("bcryptjs");
const { 
    generateAccessToken, 
    generateRefreshToken,
    getUserIdFromRefreshToken
} = require("../config/jwtProvider");

// ❌ Removed "wrapAsync" from here. It will be applied in the route file.
const registerUser = async (req, res, next) => {
    let { firstName, lastName, email, password } = req.body;

    const existingUser = await User.findOne({ email: email });
    if (existingUser) {
        // ✅ Ensure 'return' is here to stop execution
        return res.status(400).json({ message: `User Already Exist` });
    }

    password = bcrypt.hashSync(password, 8);
    const userData = new User({ firstName, lastName, email, password });
    const user = await userData.save();
    
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id); 

    // ✅ Only one response is sent per request
    return res.status(200).json({
        message: "Registration Successfully",
        token: accessToken,
        refreshToken: refreshToken,
    });
};

// ❌ Removed "wrapAsync"
const loginUser = async (req, res) => {
    let { email, password } = req.body;

    let user = await User.findOne({ email: email });
    if (!user) {
        return res.status(404).json({ message: `User Not Found` });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
        return res.status(401).json({ message: "Invalid Password" });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.password = null;
    return res.status(200).json({
        message: "Login Successfully",
        data: user,
        token: accessToken,
        refreshToken: refreshToken,
    });
};

// ❌ Removed "wrapAsync"
const refreshAccessToken = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return res.status(401).json({ message: "Refresh Token required" });
    }
    
    try {
        const userId = getUserIdFromRefreshToken(refreshToken);
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        const newAccessToken = generateAccessToken(user._id);
        
        return res.status(200).json({
            token: newAccessToken,
            message: "Token refreshed successfully",
        });
        
    } catch (err) {
        return res.status(403).json({ message: "Invalid or expired Refresh Token" });
    }
};

module.exports = { registerUser, loginUser, refreshAccessToken };