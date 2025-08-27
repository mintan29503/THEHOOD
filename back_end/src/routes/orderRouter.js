const express = require("express");
const orderController = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const staffMiddleware = require("../middleware/staffMiddleware");
const router = express.Router();

router.post("/", orderController.createOrder);
router.get("/", orderController.getAllOrders);

router.get("/momo-callback", orderController.handleMomoCallback);
router.post("/momo-ipn", orderController.handleMomoIPN);
router.post("/payment-success", orderController.processPaymentSuccess);

router.get("/user/:userId", orderController.getOrdersByUser);
router.get("/user/me", authMiddleware, orderController.getMyOrders);
router.get("/:id", orderController.getOrderById);
router.put("/:id/status", orderController.updateOrderStatus);
router.delete(
  "/:id",
  authMiddleware,
  staffMiddleware,
  orderController.deleteOrder
);

module.exports = router;
