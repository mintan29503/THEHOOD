const express = require("express");
const router = express.Router();
const tagController = require("../controllers/tagController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const staffMiddleware = require("../middleware/staffMiddleware");

router.get("/", tagController.getAllTags);
router.get("/:id", tagController.getTagById);
router.get("/product/:productId", tagController.getTagsByProductId);
router.post("/", authMiddleware, staffMiddleware, tagController.createTag);
router.put("/:id", authMiddleware, staffMiddleware, tagController.updateTag);
router.delete("/:id", authMiddleware, staffMiddleware, tagController.deleteTag);

module.exports = router;
