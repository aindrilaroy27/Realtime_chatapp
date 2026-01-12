const express = require("express");
const router = express.Router();
const userControllers = require("../controllers/user");
const wrapAsync = require("../middlewares/wrapAsync");
const { authorization } = require("../middlewares/authorization");
const upload = require("../middlewares/uploads");

router.get("/profile", authorization, wrapAsync(userControllers.getAuthUser));
router.get("/users", authorization, wrapAsync(userControllers.getAllUsers));
router.put("/update", authorization, upload.single("image"), wrapAsync(userControllers.updateUserProfile));

// ✅ NEW ROUTE
router.get("/:id", authorization, wrapAsync(userControllers.getUserById));
router.put("/block", authorization, wrapAsync(userControllers.blockUser));
router.put("/unblock", authorization, wrapAsync(userControllers.unblockUser));
router.delete("/remove", authorization, wrapAsync(userControllers.removeUser));
module.exports = router;