const sharp = require("sharp");
const cloudinary = require("cloudinary").v2;
const { extractPublicIdFromUrl } = require("../utils/cloudinaryHelper");

const processAndUploadImage = async (imageBuffer) => {
  try {
    const buffer = await sharp(imageBuffer)
      .resize(1000) // Resize nhưng giữ nguyên trong suốt
      .toFormat("webp") // Định dạng hỗ trợ alpha channel
      .webp({ quality: 80, alphaQuality: 100 }) // Giữ trong suốt tốt hơn
      .toBuffer();

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: "products", format: "webp" },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        }
      );
      uploadStream.end(buffer);
    });
  } catch (error) {
    console.error("Error processing image:", error);
    throw error;
  }
};

const uploadMultipleImages = async (imageBuffers) => {
  return Promise.all(
    imageBuffers.map((buffer) => processAndUploadImage(buffer))
  );
};

/**
 * @param {string} imageUrl - URL Cloudinary của hình ảnh cần xóa
 */
const deleteImage = async (imageUrl) => {
  try {
    const publicId = extractPublicIdFromUrl(imageUrl);
    if (!publicId) {
      console.warn(`Không thể trích xuất public ID từ URL: ${imageUrl}`);
      return;
    }

    const result = await cloudinary.uploader.destroy(publicId);
    console.log(`Kết quả xóa ảnh ${publicId}:`, result);

    return result;
  } catch (error) {
    console.error(`Lỗi khi xóa hình ảnh ${imageUrl}:`, error);
  }
};

const deleteMultipleImages = async (imageUrls) => {
  if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
    return [];
  }

  return Promise.all(imageUrls.map((url) => deleteImage(url)));
};

module.exports = {
  uploadMultipleImages,
  deleteImage,
  deleteMultipleImages,
};
