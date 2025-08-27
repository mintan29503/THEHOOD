const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Order",
    required: true,
  },
  variationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Variation",
    required: true,
  },
  quantity: { type: Number, required: true },
  priceAtPurchase: { type: Number, required: true },
});

module.exports = mongoose.model("OrderItem", OrderItemSchema);
