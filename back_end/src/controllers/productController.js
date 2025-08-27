const productService = require("../services/productService");
const sharp = require("sharp");
const { uploadMultipleImages } = require("../services/imageService");

exports.createProduct = async (req, res) => {
  try {
    const { name, categoryId, description, price, tagIds } = req.body;

    let tags = [];
    if (tagIds) {
      try {
        tags = JSON.parse(tagIds);
      } catch (error) {
        console.error("Error parsing tagIds:", error);
      }
    }

    // Lấy buffer của ảnh từ req.files và nén trước khi upload
    const images = await uploadMultipleImages(
      req.files.map((file) => file.buffer)
    );

    const product = await productService.createProduct(
      { name, categoryId, description, price, tagIds: tags },
      images
    );

    const productJson = await productService.getProductById(product._id);
    res.status(201).json(productJson);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const products = await productService.getAllProducts();
    res.json(products);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await productService.getProductById(req.params.id);
    res.json(product);
  } catch (err) {
    res.status(404).json({ msg: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { name, categoryId, description, price, existingImages, tagIds } =
      req.body;

    let existingImageUrls = [];
    if (existingImages) {
      try {
        existingImageUrls = JSON.parse(existingImages);
      } catch (error) {
        console.error("Error parsing existingImages:", error);
      }
    }

    let tags = [];
    if (tagIds) {
      try {
        tags = JSON.parse(tagIds);
      } catch (error) {
        console.error("Error parsing tagIds:", error);
      }
    }

    // Upload ảnh mới nếu có
    const newImages = req.files.length
      ? await uploadMultipleImages(req.files.map((file) => file.buffer))
      : [];

    const updatedProduct = await productService.updateProduct(
      req.params.id,
      { name, categoryId, description, price, tagIds: tags },
      newImages,
      existingImageUrls
    );

    const productJson = await productService.getProductById(req.params.id);
    res.json(productJson);
  } catch (err) {
    console.error("Error updating product:", err);
    res.status(400).json({ msg: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const result = await productService.deleteProduct(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};

exports.searchProducts = async (req, res) => {
  try {
    const { name, tagIds } = req.query;

    if (tagIds) {
      const tags = tagIds.split(",");
      const products = await productService.getProductsByTags(tags);
      return res.json(products);
    }

    if (!name) {
      return res.status(400).json({ msg: "Please provide a search term" });
    }

    const products = await productService.searchProducts(name);
    res.json(products);
  } catch (err) {
    res.status(400).json({ msg: err.message });
  }
};
