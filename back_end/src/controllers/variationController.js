const variationService = require("../services/variationService");

exports.createVariation = async (req, res) => {
  try {
    const variation = await variationService.createVariation(req.body);
    res.status(201).json(variation);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getAllVariations = async (req, res) => {
  try {
    const variations = await variationService.getAllVariations();
    res.json(variations);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getVariationsByProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const variations = await variationService.getVariationsByProduct(productId);
    res.json(variations);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getVariationById = async (req, res) => {
  try {
    const { id } = req.params;
    const variation = await variationService.getVariationById(id);
    if (!variation) return res.status(404).json({ msg: "Variation not found" });
    res.json(variation);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.updateVariation = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedVariation = await variationService.updateVariation(
      id,
      req.body
    );
    if (!updatedVariation)
      return res.status(404).json({ msg: "Variation not found" });
    res.json(updatedVariation);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.deleteVariation = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedVariation = await variationService.deleteVariation(id);
    if (!deletedVariation)
      return res.status(404).json({ msg: "Variation not found" });
    res.json({ msg: "Variation deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
