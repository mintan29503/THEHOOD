const Category = require("../models/Category");

exports.createCategory = async (name, description) => {
  const existingCategory = await Category.findOne({ name });
  if (existingCategory) throw new Error("Category already exists");

  const category = new Category({ name, description });
  await category.save();
  return category;
};

exports.getAllCategories = async () => {
  return await Category.find();
};

exports.getCategoryById = async (categoryId) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new Error("Category not found");
  return category;
};

exports.updateCategory = async (categoryId, name, description) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new Error("Category not found");

  category.name = name || category.name;
  category.description = description || category.description;
  await category.save();

  return category;
};

exports.deleteCategory = async (categoryId) => {
  const category = await Category.findByIdAndDelete(categoryId);
  if (!category) throw new Error("Category not found");
  return { message: "Category deleted successfully" };
};
