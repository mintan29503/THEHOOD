const cartService = require("../services/cartService");

exports.createCart = async (req, res) => {
  try {
    const { totalAmount } = req.body;
    const cart = await cartService.createCart(req.user.id, totalAmount);
    res.status(201).json(cart);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getCart = async (req, res) => {
  try {
    const cart = await cartService.getCartByUserId(req.user.id);
    res.json(cart);
  } catch (err) {
    console.error("Error getting cart:", err.message);
    res.status(400).json({ msg: err.message });
  }
};

exports.updateCart = async (req, res) => {
  try {
    const { items, totalQuantity, totalPrice } = req.body;

    const updatedCart = await cartService.updateCart(
      req.user.id,
      items,
      totalQuantity,
      totalPrice
    );

    res.json(updatedCart);
  } catch (err) {
    console.error("Error updating cart:", err.message);
    res.status(400).json({ msg: err.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const result = await cartService.clearCart(req.user.id);
    res.json(result);
  } catch (err) {
    console.error("Error clearing cart:", err.message);
    res.status(400).json({ msg: err.message });
  }
};
