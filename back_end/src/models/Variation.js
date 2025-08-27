const mongoose = require("mongoose");

const VariationSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  size: { type: String },
  color: { type: String },
  stockQuantity: { type: Number, required: true },
});

module.exports = mongoose.model("Variation", VariationSchema);
