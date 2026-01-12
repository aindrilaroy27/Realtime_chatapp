const express = require("express");
const router = express.Router();
const wrapAsync = require("../middlewares/wrapAsync");
const { authorization } = require("../middlewares/authorization");
const messageController = require("../controllers/message");
// ✅ Import upload middleware (reusing the one we updated for Status)
const upload = require("../middlewares/uploads");

// ✅ UPGRADE: Add upload.single("image") to handle file uploads
router.post("/", authorization, upload.single("image"), wrapAsync(messageController.createMessage));

router.get("/:chatId", authorization, wrapAsync(messageController.allMessage));
router.get(
  "/clearChat/:chatId",
  authorization,
  wrapAsync(messageController.clearChat)
);

module.exports = router;