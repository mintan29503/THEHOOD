const mongoose = require("mongoose");

const CartItemSchema = new mongoose.Schema({
  cartId: { type: mongoose.Schema.Types.ObjectId, ref: "Cart", required: true },
  variationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Variation",
    required: true,
  },
  quantity: { type: Number, required: true },
});

module.exports = mongoose.model("CartItem", CartItemSchema);
