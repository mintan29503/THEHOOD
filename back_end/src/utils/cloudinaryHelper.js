const extractPublicIdFromUrl = (url) => {
  try {
    if (!url || typeof url !== "string") return null;

    const regex = /\/upload\/(?:v\d+\/)?(.+)\.\w+$/;
    const match = url.match(regex);

    return match ? match[1] : null;
  } catch (error) {
    console.error("Lỗi khi trích xuất public ID:", error);
    return null;
  }
};

module.exports = { extractPublicIdFromUrl };
