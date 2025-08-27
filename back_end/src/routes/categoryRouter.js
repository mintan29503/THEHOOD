const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const staffMiddleware = require("../middleware/staffMiddleware");

router.post(
  "/",
  authMiddleware,
  staffMiddleware,
  categoryController.createCategory
);

router.get("/", categoryController.getAllCategories);

router.get("/:id", categoryController.getCategoryById);

router.put(
  "/:id",
  authMiddleware,
  staffMiddleware,
  categoryController.updateCategory
);

router.delete(
  "/:id",
  authMiddleware,
  staffMiddleware,
  categoryController.deleteCategory
);

module.exports = router;
