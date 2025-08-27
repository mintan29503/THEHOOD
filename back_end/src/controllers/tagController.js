const tagService = require("../services/tagService");

const getAllTags = async (req, res) => {
  try {
    const tags = await tagService.getAllTags();
    res.json(tags);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi lấy danh sách tag", error: error.message });
  }
};

const getTagById = async (req, res) => {
  try {
    const tag = await tagService.getTagById(req.params.id);
    if (!tag) {
      return res.status(404).json({ message: "Không tìm thấy tag" });
    }
    res.json(tag);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi lấy thông tin tag", error: error.message });
  }
};

const createTag = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Tên tag là bắt buộc" });
    }

    const newTag = await tagService.createTag({ name, description });
    res.status(201).json(newTag);
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi tạo tag", error: error.message });
  }
};

const updateTag = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Tên tag là bắt buộc" });
    }

    const updatedTag = await tagService.updateTag(req.params.id, {
      name,
      description,
    });
    res.json(updatedTag);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi cập nhật tag", error: error.message });
  }
};

const deleteTag = async (req, res) => {
  try {
    await tagService.deleteTag(req.params.id);
    res.json({ message: "Xóa tag thành công" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi khi xóa tag", error: error.message });
  }
};

const getTagsByProductId = async (req, res) => {
  try {
    const tags = await tagService.getTagsByProductId(req.params.productId);
    res.json(tags);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Lỗi khi lấy tag của sản phẩm", error: error.message });
  }
};

module.exports = {
  getAllTags,
  getTagById,
  createTag,
  updateTag,
  deleteTag,
  getTagsByProductId,
};
