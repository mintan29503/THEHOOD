const { default: mongoose } = require("mongoose");
const Product = require("../models/Product");
const cloudinary = require("../utils/cloudinary");
const { deleteMultipleImages } = require("../services/imageService");

exports.createProduct = async (data, images) => {
  const product = new Product({ ...data, images });
  await product.save();
  return product;
};

exports.getAllProducts = async () => {
  return await Product.aggregate([
    {
      $lookup: {
        from: "variations", // Tên bảng (collection) trong MongoDB
        localField: "_id", // Trường `_id` của Product
        foreignField: "productId", // Liên kết với `productId` trong Variation
        as: "variations", // Đặt tên cho kết quả
      },
    },
    {
      $lookup: {
        from: "categories",
        localField: "categoryId",
        foreignField: "_id",
        as: "category",
      },
    },
    {
      $unwind: { path: "$category", preserveNullAndEmptyArrays: true }, // Giữ lại nếu không có category
    },
    {
      $lookup: {
        from: "tags",
        localField: "tagIds",
        foreignField: "_id",
        as: "tags",
      },
    },
  ]);
};

exports.getProductById = async (productId) => {
  return await Product.aggregate([
    {
      $match: { _id: new mongoose.Types.ObjectId(productId) }, // Tìm sản phẩm theo ID
    },
    {
      $lookup: {
        from: "variations",
        localField: "_id",
        foreignField: "productId",
        as: "variations",
      },
    },
    {
      $lookup: {
        from: "categories",
        localField: "categoryId",
        foreignField: "_id",
        as: "category",
      },
    },
    {
      $unwind: { path: "$category", preserveNullAndEmptyArrays: true }, // Giữ category nếu có
    },
    {
      $lookup: {
        from: "tags",
        localField: "tagIds",
        foreignField: "_id",
        as: "tags",
      },
    },
  ]);
};

exports.updateProduct = async (id, data, newImages, existingImageUrls = []) => {
  const product = await Product.findById(id);
  if (!product) throw new Error("Product not found");

  // Tìm những hình ảnh đã bị xóa (có trong DB nhưng không có trong danh sách giữ lại)
  const imagesToDelete = product.images.filter(
    (imgUrl) => !existingImageUrls.includes(imgUrl)
  );

  // Xóa những hình ảnh đã bị loại bỏ khỏi Cloudinary
  if (imagesToDelete.length > 0) {
    console.log("Các ảnh cần xóa:", imagesToDelete);
    await deleteMultipleImages(imagesToDelete);
  }

  const updatedImages = [...existingImageUrls, ...newImages];

  product.images = updatedImages;
  Object.assign(product, data);

  await product.save();
  return product;
};

exports.deleteProduct = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new Error("Product not found");

  if (product.images && product.images.length > 0) {
    console.log("Xóa tất cả ảnh của sản phẩm:", product.images);
    await deleteMultipleImages(product.images);
  }

  await Product.findByIdAndDelete(id);
  return { message: "Product deleted successfully" };
};

exports.searchProducts = async (name) => {
  return await Product.find({
    name: { $regex: name, $options: "i" },
  })
    .populate("categoryId")
    .populate("tagIds");
};

exports.getProductsByTags = async (tagIds) => {
  return await Product.find({
    tagIds: { $in: tagIds },
  })
    .populate("categoryId")
    .populate("tagIds");
};
