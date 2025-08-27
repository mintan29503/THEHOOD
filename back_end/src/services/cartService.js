const User = require("../models/User");
const Variation = require("../models/Variation");
const Product = require("../models/Product");

exports.getCartByUserId = async (userId) => {
  const user = await User.findById(userId).populate({
    path: "cart.items.variationId",
    populate: {
      path: "productId",
    },
  });

  if (!user) throw new Error("User not found");

  const items = user.cart.items.map((item) => {
    const variation = item.variationId;
    const product = variation.productId;

    return {
      productId: product._id.toString(),
      variationId: variation._id.toString(),
      name: product.name,
      price: variation.price || product.price,
      image: product.images?.[0] || "",
      color: variation.color,
      size: variation.size,
      quantity: item.quantity,
    };
  });

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return {
    items,
    totalQuantity,
    totalPrice,
  };
};

exports.updateCart = async (userId, items, totalQuantity, totalPrice) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const cartItems = [];

  for (const item of items) {
    const variation = await Variation.findById(item.variationId);
    if (!variation) {
      throw new Error(`Variation with ID ${item.variationId} not found`);
    }

    cartItems.push({
      variationId: item.variationId,
      quantity: item.quantity,
      amount: item.price * item.quantity,
    });
  }

  user.cart = {
    items: cartItems,
    totalAmount: totalPrice,
  };

  await user.save();

  return await this.getCartByUserId(userId);
};

exports.clearCart = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  user.cart = {
    items: [],
    totalAmount: 0,
  };

  await user.save();
  return { message: "Cart cleared successfully" };
};
