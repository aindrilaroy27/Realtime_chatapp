const express = require("express");
const router = express.Router();
const authControllers = require("../controllers/auth");
const wrapAsync = require("../middlewares/wrapAsync");

router.post("/signup", wrapAsync(authControllers.registerUser));
router.post("/signin", wrapAsync(authControllers.loginUser));
// 🔑 UPGRADE: New route to get a fresh Access Token
router.post("/refresh-token", wrapAsync(authControllers.refreshAccessToken)); 

module.exports = router;