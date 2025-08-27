const crypto = require("crypto");
const axios = require("axios");
require("dotenv").config();

/**
 * Tạo yêu cầu thanh toán MoMo
 * @param {string} orderId - Mã đơn hàng
 * @param {number} amount - Số tiền cần thanh toán
 * @param {string} orderInfo - Thông tin đơn hàng
 * @param {string} redirectUrl - URL chuyển hướng sau khi thanh toán
 * @returns {Promise<object>} - Kết quả từ API MoMo
 */
exports.createPayment = async (orderId, amount, orderInfo) => {
  try {
    const requestId = Date.now().toString();
    const requestType = "payWithMethod";
    const extraData = "";
    const partnerCode = process.env.MOMO_PARTNER_CODE;
    const accessKey = process.env.MOMO_ACCESS_KEY;
    const secretKey = process.env.MOMO_SECRET_KEY;
    const redirectUrl = process.env.MOMO_REDIRECT_URL;
    const ipnUrl = process.env.MOMO_IPN_URL;
    const orderIdStr = orderId.toString();
    const amountStr = amount.toString();

    const rawSignature = `accessKey=${accessKey}&amount=${amountStr}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${orderIdStr}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=${requestType}`;

    const signature = crypto
      .createHmac("sha256", secretKey)
      .update(rawSignature)
      .digest("hex");

    const requestBody = {
      partnerCode: partnerCode,
      accessKey: accessKey,
      requestId: requestId,
      amount: amountStr,
      orderId: orderIdStr,
      orderInfo: orderInfo,
      redirectUrl: redirectUrl,
      ipnUrl: ipnUrl,
      extraData: extraData,
      requestType: requestType,
      signature: signature,
      lang: "vi",
    };

    const response = await axios.post(
      process.env.MOMO_API_ENDPOINT,
      requestBody
    );
    console.log("MoMo response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error creating MoMo payment:", error);
    throw error;
  }
};

/**
 * Xác thực callback từ MoMo
 * @param {object} resultQuery - Query params từ MoMo
 * @returns {boolean} - Kết quả xác thực
 */
exports.verifyPaymentResult = (resultQuery) => {
  try {
    const {
      partnerCode,
      orderId,
      requestId,
      amount,
      orderInfo,
      orderType,
      transId,
      resultCode,
      message,
      payType,
      responseTime,
      extraData,
      signature,
    } = resultQuery;

    const rawSignature = `accessKey=${process.env.MOMO_ACCESS_KEY}&amount=${amount}&extraData=${extraData}&message=${message}&orderId=${orderId}&orderInfo=${orderInfo}&orderType=${orderType}&partnerCode=${partnerCode}&payType=${payType}&requestId=${requestId}&responseTime=${responseTime}&resultCode=${resultCode}&transId=${transId}`;

    const computedSignature = crypto
      .createHmac("sha256", process.env.MOMO_SECRET_KEY)
      .update(rawSignature)
      .digest("hex");

    return computedSignature === signature;
  } catch (error) {
    console.error("Error verifying MoMo payment:", error);
    return false;
  }
};
