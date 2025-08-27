const CartItem = require("../models/CartItem");
const Cart = require("../models/Cart");

exports.addItemToCart = async (cartId, variationId, quantity) => {
  let cartItem = await CartItem.findOne({ cartId, variationId });

  if (cartItem) {
    cartItem.quantity += quantity;
  } else {
    cartItem = new CartItem({ cartId, variationId, quantity });
  }

  await cartItem.save();
  return cartItem;
};

exports.getItemsByCartId = async (cartId) => {
  const cartItems = await CartItem.find({ cartId }).populate("variationId");
  return cartItems;
};

exports.updateCartItem = async (cartItemId, quantity) => {
  const cartItem = await CartItem.findById(cartItemId);
  if (!cartItem) throw new Error("CartItem not found");

  cartItem.quantity = quantity;
  await cartItem.save();

  return cartItem;
};

exports.removeItemFromCart = async (cartItemId) => {
  const cartItem = await CartItem.findByIdAndDelete(cartItemId);
  if (!cartItem) throw new Error("CartItem not found");

  return { message: "CartItem removed successfully" };
};

exports.clearCart = async (cartId) => {
  await CartItem.deleteMany({ cartId });
  return { message: "All items removed from cart" };
};
