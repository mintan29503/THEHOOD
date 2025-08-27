const OrderItemService = require("../services/orderItemService");

exports.createOrderItem = async (req, res) => {
  try {
    const orderItem = await OrderItemService.createOrderItem(req.body);
    res.status(201).json(orderItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOrderItems = async (req, res) => {
  try {
    const orderItems = await OrderItemService.getOrderItems();
    res.status(200).json(orderItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOrderItemById = async (req, res) => {
  try {
    const orderItem = await OrderItemService.getOrderItemById(req.params.id);
    if (!orderItem) {
      return res.status(404).json({ message: "Order item not found" });
    }
    res.status(200).json(orderItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateOrderItem = async (req, res) => {
  try {
    const orderItem = await OrderItemService.updateOrderItem(
      req.params.id,
      req.body
    );
    if (!orderItem) {
      return res.status(404).json({ message: "Order item not found" });
    }
    res.status(200).json(orderItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteOrderItem = async (req, res) => {
  try {
    const deleted = await OrderItemService.deleteOrderItem(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Order item not found" });
    }
    res.status(200).json({ message: "Order item deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
