const orderService = require("../services/orderService");
const momoService = require("../services/momoService");
const querystring = require("querystring");

exports.createOrder = async (req, res) => {
  try {
    const {
      shippingAddressId,
      address,
      items,
      totalPrice,
      paymentMethod,
      userId,
      isSave,
      note,
    } = req.body;
    if (!address || !items || !totalPrice || !paymentMethod) {
      return res.status(400).json({ msg: "Missing required fields" });
    }
    const orderData = {
      userId: userId ? userId : "67d164cc7110bd17b0c48f59",
      totalAmount: totalPrice,
      orderDate: new Date(),
      status: "Pending",
      shippingAddress: {
        userId: userId && isSave ? userId : "67d164cc7110bd17b0c48f59",
        name: address.name,
        phone: address.phone,
        addrDsc: address.addrDsc,
        ward: address.ward,
        district: address.district,
        province: address.province,
      },
      note: note,
      paymentMethod: paymentMethod,
      items: items,
    };

    const order = await orderService.createOrder(
      orderData,
      shippingAddressId,
      isSave
    );

    if (paymentMethod === "momo") {
      try {
        const customerName = address.name;
        const orderInfo = `Thanh toán đơn hàng #${order._id} cho ${customerName}`;

        const momoResponse = await momoService.createPayment(
          order._id,
          totalPrice,
          orderInfo
        );

        return res.status(201).json({
          order: order,
          paymentMethod: "momo",
          paymentInfo: momoResponse,
        });
      } catch (momoError) {
        console.error("MoMo payment error:", momoError);
        return res.status(500).json({
          msg: "Lỗi khi tạo thanh toán MoMo",
          error: momoError.message,
        });
      }
    }

    res.status(201).json(order);
  } catch (err) {
    console.log("Loi ne", err);
    res.status(500).json({ msg: err.message });
  }
};

exports.processPaymentSuccess = async (req, res) => {
  try {
    const { orderId, resultCode } = req.body;

    if (!orderId) {
      return res.status(400).json({ message: "Missing orderId parameter" });
    }

    console.log("Processing payment success for orderId:", orderId);

    const updatedOrder = await orderService.updateOrderStatus(
      orderId,
      "Processing"
    );

    if (!updatedOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error("Error processing payment success:", error);
    return res.status(500).json({ message: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await orderService.getAllOrders();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const orders = await orderService.getOrdersByUser(userId);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    if (!order) return res.status(404).json({ msg: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updatedOrder = await orderService.updateOrderStatus(id, status);
    if (!updatedOrder) return res.status(404).json({ msg: "Order not found" });
    res.json(updatedOrder);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedOrder = await orderService.deleteOrder(id);
    if (!deletedOrder) return res.status(404).json({ msg: "Order not found" });
    res.json({ msg: "Order deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await orderService.getOrdersByUser(userId);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.handleMomoCallback = async (req, res) => {
  console.log("MoMo callback received");
  try {
    const resultQuery = req.query;
    console.log("MoMo callback received:", resultQuery);

    const isValidSignature = momoService.verifyPaymentResult(resultQuery);
    console.log("Signature validation:", isValidSignature);

    if (!isValidSignature) {
      console.error("Invalid signature from MoMo");
      return res.status(400).json({ message: "Invalid signature" });
    }
    if (resultQuery.resultCode === "0") {
      console.log("Callback");

      const orderId = resultQuery.orderId;
      console.log("Updating order status for orderId:", orderId);

      try {
        const updatedOrder = await orderService.updateOrderStatus(
          orderId,
          "Processing"
        );
        console.log("Order status updated:", updatedOrder);
        if (!updatedOrder) {
          console.error("Order not found:", orderId);
          return res.status(404).json({ message: "Order not found" });
        }
      } catch (updateError) {
        console.error("Error updating order status:", updateError);
        return res.status(500).json({ message: "Error updating order status" });
      }
    }

    return res.status(200).send("Received callback from MoMo");
  } catch (error) {
    console.error("Error handling MoMo callback:", error);
    return res.status(500).json({ msg: error.message });
  }
};

exports.handleMomoIPN = async (req, res) => {
  try {
    console.log("MoMo IPN received");
    const ipnData = req.body;
    console.log("MoMo IPN received:", ipnData);

    const isValidSignature = momoService.verifyPaymentResult(ipnData);
    console.log("IPN signature validation:", isValidSignature);

    if (ipnData.resultCode === "0") {
      const orderId = ipnData.orderId;
      console.log("Updating order status for orderId:", orderId);

      try {
        const updatedOrder = await orderService.updateOrderStatus(
          orderId,
          "Processing"
        );
        console.log("Order status updated:", updatedOrder);

        if (!updatedOrder) {
          console.error("Order not found:", orderId);
          return res.status(404).json({ message: "Order not found" });
        }
      } catch (updateError) {
        console.error("Error updating order status:", updateError);
        return res.status(500).json({ message: "Error updating order status" });
      }

      return res
        .status(200)
        .json({ message: "Successfully processed payment notification" });
    } else {
      // Thanh toán thất bại
      console.log("Payment failed:", ipnData.message);
      return res
        .status(200)
        .json({ message: "Payment failed but notification received" });
    }
  } catch (error) {
    console.error("Error handling MoMo IPN:", error);
    return res.status(500).json({ message: error.message });
  }
};
