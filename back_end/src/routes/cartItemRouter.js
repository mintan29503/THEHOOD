const express = require("express");
const router = express.Router();
const cartItemController = require("../controllers/cartItemController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, cartItemController.addItem);

router.get("/:cartId", authMiddleware, cartItemController.getCartItems);

router.put("/:cartItemId", authMiddleware, cartItemController.updateItem);

router.delete("/:cartItemId", authMiddleware, cartItemController.removeItem);

router.delete("/clear/:cartId", authMiddleware, cartItemController.clearCart);

module.exports = router;
