const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");
const Address = require("../models/Address");
const variationService = require("./variationService");
const mongoose = require("mongoose");
const ObjectId = mongoose.Types.ObjectId;

exports.createOrder = async (orderData, addressId, isSave) => {
  try {
    let address = null;
    if (!addressId) {
      address = await Address.create(orderData.shippingAddress);
    }

    const order = await Order.create({
      userId: orderData.userId,
      totalAmount: orderData.totalAmount,
      orderDate: orderData.orderDate,
      status: orderData.status,
      shippingAddressId: addressId ? addressId : address._id,
      paymentMethod: orderData.paymentMethod,
      note: orderData.note,
    });

    const orderItems = await Promise.all(
      orderData.items.map(async (item) => {
        await variationService.updateStockQuantity(
          item.variationId,
          item.quantity
        );
        return {
          orderId: order._id,
          variationId: item.variationId,
          quantity: item.quantity,
          priceAtPurchase: item.price,
        };
      })
    );

    await OrderItem.insertMany(orderItems);

    return order;
  } catch (error) {
    console.error("Error creating order:", error);
    throw error;
  }
};

exports.getAllOrders = async () => {
  return await Order.aggregate([
    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },

    {
      $lookup: {
        from: "addresses",
        localField: "shippingAddressId",
        foreignField: "_id",
        as: "shippingAddress",
      },
    },
    { $unwind: { path: "$shippingAddress", preserveNullAndEmptyArrays: true } },

    {
      $lookup: {
        from: "orderitems",
        localField: "_id",
        foreignField: "orderId",
        as: "orderItems",
      },
    },

    {
      $lookup: {
        from: "variations",
        localField: "orderItems.variationId",
        foreignField: "_id",
        as: "variations",
      },
    },

    {
      $lookup: {
        from: "products",
        localField: "variations.productId",
        foreignField: "_id",
        as: "products",
      },
    },
  ]);
};

exports.getOrdersByUser = async (userId) => {
  return await Order.find({ userId }).populate("shippingAddressId");
};

exports.getOrderById = async (id) => {
  return await Order.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(id) } },

    {
      $lookup: {
        from: "users",
        localField: "userId",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },

    {
      $lookup: {
        from: "addresses",
        localField: "shippingAddressId",
        foreignField: "_id",
        as: "shippingAddress",
      },
    },
    { $unwind: { path: "$shippingAddress", preserveNullAndEmptyArrays: true } },

    {
      $lookup: {
        from: "orderitems",
        localField: "_id",
        foreignField: "orderId",
        as: "orderItems",
      },
    },

    {
      $lookup: {
        from: "variations",
        localField: "orderItems.variationId",
        foreignField: "_id",
        as: "variations",
      },
    },

    {
      $lookup: {
        from: "products",
        localField: "variations.productId",
        foreignField: "_id",
        as: "products",
      },
    },
  ]).exec();
};

exports.updateOrderStatus = async (id, status) => {
  try {
    console.log("Updating order status with id:", id, "to status:", status);

    const orderId =
      typeof id === "string" ? new mongoose.Types.ObjectId(id) : id;

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    );

    console.log("Updated order:", updatedOrder);
    return updatedOrder;
  } catch (error) {
    console.error("Error updating order status:", error);
    throw error;
  }
};

exports.deleteOrder = async (id) => {
  return await Order.findByIdAndDelete(id);
};
