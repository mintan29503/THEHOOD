import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Spinner } from "@heroui/react";
import { CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { useCart } from "@/context/CartContext";
import axios from "@/utils/axios.customize";

const PaymentResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [orderId, setOrderId] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const { clearCart } = useCart();

  useEffect(() => {
    const processPaymentResult = async () => {
      try {
        const params = new URLSearchParams(location.search);

        if (params.has("resultCode") && params.has("orderId")) {
          const resultCode = params.get("resultCode");
          const momoOrderId = params.get("orderId");
          const message = params.get("message");

          setOrderId(momoOrderId);

          if (resultCode === "0") {
            setPaymentStatus("success");
            axios
              .post("/api/orders/payment-success", {
                orderId: momoOrderId, // Sửa thành orderId để khớp với backend
                resultCode,
              })
              .then((response) => {
                console.log("Order status updated successfully", response.data);
              })
              .catch((error) => {
                console.error("Failed to update order status", error);
              });
            clearCart();
          } else {
            setPaymentStatus("failed");
            setErrorMessage(message || "Giao dịch không thành công");
          }
        } else {
          const status = params.get("status");
          const orderIdParam = params.get("orderId");
          const message = params.get("message");

          setPaymentStatus(status);
          setOrderId(orderIdParam);
          if (message) setErrorMessage(message);

          if (status === "success") {
            clearCart();
          }
        }
      } catch (error) {
        console.error("Lỗi xử lý kết quả thanh toán:", error);
        setPaymentStatus("failed");
        setErrorMessage("Đã xảy ra lỗi khi xử lý kết quả thanh toán");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      processPaymentResult();
    }, 1000);

    return () => clearTimeout(timer);
  }, [location, clearCart]);

  const handleContinueShopping = () => {
    navigate("/");
  };

  const handleViewOrder = () => {
    navigate("/account/orders");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <Spinner size="lg" />
        <p className="mt-4 text-lg text-gray-700">
          Đang xử lý kết quả thanh toán...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-md rounded-lg">
        {paymentStatus === "success" ? (
          <>
            <div className="flex flex-col items-center justify-center">
              <CheckCircleIcon className="w-20 h-20 text-green-500" />
              <h1 className="mt-4 text-2xl font-bold text-gray-800">
                Thanh toán thành công!
              </h1>
              <p className="mt-2 text-center text-gray-600">
                Cảm ơn bạn đã thanh toán. Đơn hàng của bạn đã được xác nhận.
              </p>
              {orderId && (
                <p className="mt-2 text-gray-600">
                  Mã đơn hàng: <span className="font-medium">{orderId}</span>
                </p>
              )}
            </div>
            <div className="flex flex-col space-y-3">
              <Link to="/">
                <Button
                  color="light"
                  variant="bordered"
                  size="lg"
                  className="w-full"
                  onPress={handleContinueShopping}
                >
                  Tiếp tục mua sắm
                </Button>
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col items-center justify-center">
              <XCircleIcon className="w-20 h-20 text-red-500" />
              <h1 className="mt-4 text-2xl font-bold text-gray-800">
                Thanh toán thất bại
              </h1>
              <p className="mt-2 text-center text-gray-600">
                Rất tiếc, thanh toán của bạn không thành công.
                {errorMessage && (
                  <span className="block mt-2 text-red-600">
                    Lỗi: {errorMessage}
                  </span>
                )}
              </p>
            </div>
            <div className="flex flex-col space-y-3">
              <Button
                color="dark"
                variant="solid"
                size="lg"
                className="w-full"
                onPress={() => navigate("/checkout")}
              >
                Thử lại
              </Button>
              <Button
                color="light"
                variant="bordered"
                size="lg"
                className="w-full"
                onPress={handleContinueShopping}
              >
                Tiếp tục mua sắm
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentResult;
