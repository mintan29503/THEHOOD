const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const staffMiddleware = require("../middleware/staffMiddleware");
const upload = require("../utils/multer");

router.post(
  "/",
  authMiddleware,
  staffMiddleware,
  upload.array("images", 20),
  productController.createProduct
);
router.get("/", productController.getAllProducts);
router.get("/search", productController.searchProducts);
router.get("/:id", productController.getProductById);
router.put(
  "/:id",
  authMiddleware,
  staffMiddleware,
  upload.array("newImages", 20),
  productController.updateProduct
);
router.delete(
  "/:id",
  authMiddleware,
  staffMiddleware,
  productController.deleteProduct
);

module.exports = router;
