const Tag = require("../models/Tag");
const Product = require("../models/Product");

const getAllTags = async () => {
  try {
    const tags = await Tag.find().sort({ name: 1 });
    return tags;
  } catch (error) {
    throw error;
  }
};

const getTagById = async (id) => {
  try {
    const tag = await Tag.findById(id);
    return tag;
  } catch (error) {
    throw error;
  }
};

const createTag = async (tagData) => {
  try {
    const tag = new Tag(tagData);
    await tag.save();
    return tag;
  } catch (error) {
    throw error;
  }
};

const updateTag = async (id, tagData) => {
  try {
    const tag = await Tag.findByIdAndUpdate(id, tagData, { new: true });
    return tag;
  } catch (error) {
    throw error;
  }
};

const deleteTag = async (id) => {
  try {
    await Product.updateMany({ tagIds: id }, { $pull: { tagIds: id } });

    await Tag.findByIdAndDelete(id);
    return true;
  } catch (error) {
    throw error;
  }
};

const getTagsByProductId = async (productId) => {
  try {
    const product = await Product.findById(productId).populate("tagIds");
    return product ? product.tagIds : [];
  } catch (error) {
    throw error;
  }
};

const updateProductTags = async (productId, tagIds) => {
  try {
    await Product.findByIdAndUpdate(productId, { tagIds });
    return true;
  } catch (error) {
    throw error;
  }
};

const getProductsByTags = async (tagIds) => {
  try {
    if (!tagIds || tagIds.length === 0) {
      return [];
    }

    const products = await Product.find({
      tagIds: { $in: tagIds },
    }).populate("categoryId");

    return products;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getAllTags,
  getTagById,
  createTag,
  updateTag,
  deleteTag,
  getTagsByProductId,
  updateProductTags,
  getProductsByTags,
};
