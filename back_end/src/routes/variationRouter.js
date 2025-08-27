const express = require("express");
const router = express.Router();
const variationController = require("../controllers/variationController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const staffMiddleware = require("../middleware/staffMiddleware");

router.post(
  "/",
  authMiddleware,
  staffMiddleware,
  variationController.createVariation
);
router.get("/", variationController.getAllVariations);
router.get("/:productId/product", variationController.getVariationsByProduct);
router.get("/:id", variationController.getVariationById);
router.put(
  "/:id",
  authMiddleware,
  staffMiddleware,
  variationController.updateVariation
);
router.delete(
  "/:id",
  authMiddleware,
  staffMiddleware,
  variationController.deleteVariation
);

module.exports = router;
