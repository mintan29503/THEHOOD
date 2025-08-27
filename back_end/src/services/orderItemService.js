const OrderItem = require("../models/OrderItem");

exports.createOrderItem = async (data) => {
  return await OrderItem.create(data);
};

exports.getOrderItems = async () => {
  return await OrderItem.find()
    .populate({
      path: "variationId",
      populate: {
        path: "productId",
      },
    })
    .populate("orderId");
};

exports.getOrderItemById = async (id) => {
  return await OrderItem.findById(id).populate("orderId variationId");
};

exports.updateOrderItem = async (id, data) => {
  return await OrderItem.findByIdAndUpdate(id, data, { new: true });
};

exports.deleteOrderItem = async (id) => {
  return await OrderItem.findByIdAndDelete(id);
};
