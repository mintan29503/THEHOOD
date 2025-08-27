const cartItemService = require("../services/cartItemService");

exports.addItem = async (req, res) => {
  try {
    const { cartId, variationId, quantity } = req.body;
    const cartItem = await cartItemService.addItemToCart(
      cartId,
      variationId,
      quantity
    );
    res.status(201).json(cartItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getCartItems = async (req, res) => {
  try {
    const cartItems = await cartItemService.getItemsByCartId(req.params.cartId);
    res.status(200).json(cartItems);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

exports.updateItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const cartItem = await cartItemService.updateCartItem(
      req.params.cartItemId,
      quantity
    );
    res.status(200).json(cartItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const result = await cartItemService.removeItemFromCart(
      req.params.cartItemId
    );
    res.status(200).json(result);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const result = await cartItemService.clearCart(req.params.cartId);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
