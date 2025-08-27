const Variation = require("../models/Variation");

exports.createVariation = async (variationData) => {
  return await Variation.create(variationData);
};

exports.getAllVariations = async () => {
  return await Variation.find().populate("productId");
};

exports.getVariationsByProduct = async (productId) => {
  return await Variation.find({ productId }).populate("productId");
};

exports.getVariationById = async (id) => {
  return await Variation.findById(id).populate("productId");
};

exports.updateVariation = async (id, updateData) => {
  return await Variation.findByIdAndUpdate(id, updateData, { new: true });
};

exports.deleteVariation = async (id) => {
  return await Variation.findByIdAndDelete(id);
};

exports.updateStockQuantity = async (id, quantity) => {
  return await Variation.findByIdAndUpdate(
    id,
    { $inc: { stockQuantity: -quantity } },
    { new: true }
  );
};
