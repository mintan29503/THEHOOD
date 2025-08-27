import { useState, useEffect } from "react";
import {
  Button,
  Spinner,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Popover,
  PopoverContent,
} from "@heroui/react";
import { useNavigate } from "react-router-dom";
import axios from "@/utils/axios.customize";
import { useUser } from "@/context/UserContext";

const formatPrice = (price) => {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "₫";
};

const translateOrderStatus = (status) => {
  const statusMap = {
    Pending: "Chờ xác nhận",
    Processing: "Đang xử lý",
    Shipped: "Đang giao",
    Delivered: "Đã giao",
    Cancelled: "Đã hủy",
  };
  return statusMap[status] || status;
};

const OrdersTab = ({ onCloseDrawer }) => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useUser();

  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/orders/user/${user._id}`);
        setOrders(response.data);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setError("Không thể tải danh sách đơn hàng");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user._id]);

  const handleViewOrder = async (order) => {
    try {
      setSelectedOrder(order);
      setLoadingDetails(true);
      const response = await axios.get(`/api/orders/${order._id}`);
      setOrderDetails(response.data[0]);
      onOpen();
    } catch (err) {
      console.error("Error fetching order details:", err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString("vi-VN", options);
  };

  const cancelHandler = async () => {
    try {
      setCancelLoading(true);
      await axios.put(`/api/orders/${orderDetails._id}/status`, {
        status: "Cancelled",
      });
      setOrderDetails((prev) => ({ ...prev, status: "Cancelled" }));

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderDetails._id
            ? { ...order, status: "Cancelled" }
            : order
        )
      );

      setShowCancelConfirm(false);
    } catch (err) {
      console.error("Error cancelling order:", err);
    } finally {
      setCancelLoading(false);
    }
  };

  return (
    <div className="py-4">
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-medium text-lg mb-4">Lịch sử đơn hàng</h3>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <p className="text-red-500">{error}</p>
            <Button
              className="mt-4 bg-black text-white"
              size="sm"
              onClick={() => window.location.reload()}
            >
              Thử lại
            </Button>
          </div>
        ) : orders.length > 0 ? (
          <div className="overflow-auto max-h-[400px] scrollbar-hide">
            <table className="table w-full">
              <thead className="sticky top-0 bg-gray-50 z-10">
                <tr>
                  <th className="text-left">Mã đơn</th>
                  <th className="text-center">Ngày đặt</th>
                  <th className="text-center">Trạng thái</th>
                  <th className="text-right">Tổng tiền</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="cursor-pointer hover:bg-gray-100"
                    onClick={() => handleViewOrder(order)}
                  >
                    <td className="text-left">
                      <span className="text-sm font-mono">
                        #{order._id.substring(order._id.length - 8)}
                      </span>
                    </td>
                    <td className="text-center">
                      {new Date(order.orderDate).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="text-center">
                      <span
                        className={`${
                          order.status === "Pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : order.status === "Processing"
                            ? "bg-blue-100 text-blue-800"
                            : order.status === "Shipped"
                            ? "bg-purple-100 text-purple-800"
                            : order.status === "Delivered"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        } px-3 py-1 rounded-full text-xs font-medium`}
                      >
                        {translateOrderStatus(order.status)}
                      </span>
                    </td>
                    <td className="text-right">
                      {formatPrice(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-gray-500">Bạn chưa có đơn hàng nào</p>
          </div>
        )}

        <div className="mt-6">
          <Button
            className="w-full bg-black text-white py-3 rounded-none"
            onClick={() => {
              navigate("/shop");
              if (onCloseDrawer) onCloseDrawer();
            }}
          >
            Tiếp tục mua sắm
          </Button>
        </div>
      </div>

      <Modal
        backdrop="opaque"
        classNames={{
          backdrop:
            "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20",
        }}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        size="3xl"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Chi tiết đơn hàng - #
                {selectedOrder?._id.substring(selectedOrder?._id.length - 8)}
              </ModalHeader>
              <ModalBody>
                {loadingDetails ? (
                  <div className="flex justify-center items-center py-8">
                    <Spinner size="lg" />
                  </div>
                ) : orderDetails ? (
                  <div className="space-y-6">
                    {/* Thông tin đơn hàng */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="font-medium text-lg mb-2">
                          Thông tin đơn hàng
                        </h3>
                        <div className="space-y-2">
                          <p>
                            <span className="font-medium">Mã đơn hàng:</span>{" "}
                            {orderDetails._id.substring(
                              orderDetails._id.length - 12
                            )}
                          </p>
                          <p>
                            <span className="font-medium">Ngày đặt:</span>{" "}
                            {formatDate(orderDetails.orderDate)}
                          </p>
                          <p>
                            <span className="font-medium">Trạng thái:</span>
                            <span
                              className={`ml-2 badge ${
                                orderDetails.status === "Pending"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : orderDetails.status === "Processing"
                                  ? "bg-blue-100 text-blue-800"
                                  : orderDetails.status === "Shipped"
                                  ? "bg-purple-100 text-purple-800"
                                  : orderDetails.status === "Delivered"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              } px-3 py-1 rounded-full text-xs font-medium`}
                            >
                              {translateOrderStatus(orderDetails.status)}
                            </span>
                          </p>
                          <p>
                            <span className="font-medium">
                              Phương thức thanh toán:
                            </span>{" "}
                            {orderDetails.paymentMethod === "COD"
                              ? "Thanh toán khi nhận hàng"
                              : orderDetails.paymentMethod}
                          </p>
                          <p>
                            <span className="font-medium">Tổng tiền:</span>{" "}
                            {formatPrice(orderDetails.totalAmount)}
                          </p>
                          {orderDetails.note && (
                            <p>
                              <span className="font-medium">Ghi chú:</span>{" "}
                              {orderDetails.note}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="font-medium text-lg mb-2">
                          Địa chỉ giao hàng
                        </h3>
                        <div className="space-y-2">
                          <p>
                            <span className="font-medium">Người nhận:</span>{" "}
                            {orderDetails.shippingAddress?.name}
                          </p>
                          <p>
                            <span className="font-medium">Số điện thoại:</span>{" "}
                            {orderDetails.shippingAddress?.phone}
                          </p>
                          <p>
                            <span className="font-medium">Địa chỉ:</span>{" "}
                            {orderDetails.shippingAddress?.addrDsc},{" "}
                            {orderDetails.shippingAddress?.ward},{" "}
                            {orderDetails.shippingAddress?.district},{" "}
                            {orderDetails.shippingAddress?.province}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Sản phẩm trong đơn hàng */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-medium text-lg mb-4">
                        Sản phẩm đã đặt
                      </h3>
                      <div className="overflow-auto max-h-[200px] scrollbar-hide">
                        <table className="table w-full">
                          <thead className="sticky top-0 bg-gray-50 z-10">
                            <tr>
                              <th className="text-left">Sản phẩm</th>
                              <th className="text-center">Màu / Size</th>
                              <th className="text-center">Giá</th>
                              <th className="text-center">Số lượng</th>
                              <th className="text-right">Thành tiền</th>
                            </tr>
                          </thead>
                          <tbody>
                            {orderDetails.orderItems.map((item) => {
                              const variation =
                                orderDetails.variations &&
                                orderDetails.variations.find(
                                  (v) => v._id === item.variationId
                                );

                              const product =
                                orderDetails.products &&
                                orderDetails.products.find(
                                  (p) =>
                                    variation && p._id === variation.productId
                                );

                              return (
                                <tr key={item._id}>
                                  <td className="py-3">
                                    <div className="flex items-center">
                                      {product && (
                                        <>
                                          <img
                                            src={product.images[0]}
                                            alt={product.name}
                                            className="w-12 h-12 object-cover rounded mr-3"
                                          />
                                          <span>{product.name}</span>
                                        </>
                                      )}
                                    </div>
                                  </td>
                                  <td className="text-center">
                                    {variation
                                      ? `${variation.color} / ${variation.size}`
                                      : "N/A"}
                                  </td>
                                  <td className="text-center">
                                    {formatPrice(item.priceAtPurchase)}
                                  </td>
                                  <td className="text-center">
                                    {item.quantity}
                                  </td>
                                  <td className="text-right">
                                    {formatPrice(
                                      item.priceAtPurchase * item.quantity
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                          <tfoot className="border-t">
                            <tr>
                              <td
                                colSpan="4"
                                className="text-right font-medium"
                              >
                                Tổng cộng:
                              </td>
                              <td className="text-right font-medium">
                                {formatPrice(orderDetails.totalAmount)}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-red-500">
                      Không thể tải thông tin đơn hàng
                    </p>
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Đóng
                </Button>
                {orderDetails && orderDetails.status === "Pending" && (
                  <>
                    <Button
                      className="bg-red-600 text-white"
                      onPress={() => setShowCancelConfirm(true)}
                    >
                      Hủy đơn hàng
                    </Button>

                    {showCancelConfirm && (
                      <div className="fixed inset-0 z-[1000] flex items-center justify-center">
                        <div
                          className="absolute inset-0"
                          onClick={() => setShowCancelConfirm(false)}
                        ></div>
                        <Popover
                          isOpen={true}
                          onOpenChange={(open) =>
                            !open && setShowCancelConfirm(false)
                          }
                          className="z-[1010]"
                        >
                          <PopoverContent className="z-[1020] bg-white rounded-lg border border-gray-200">
                            <div className="px-3 py-3">
                              <h3 className="font-semibold text-sm">
                                Bạn có chắc chắn muốn hủy đơn hàng này không?
                              </h3>
                              <div className="mt-2 flex gap-2">
                                <Button
                                  className="bg-gray-900 text-white font-normal"
                                  onPress={cancelHandler}
                                  isLoading={cancelLoading}
                                >
                                  Xác nhận
                                </Button>
                                <Button
                                  className="bg-gray-300 text-black font-normal"
                                  onPress={() => setShowCancelConfirm(false)}
                                >
                                  Hủy
                                </Button>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>
                    )}
                  </>
                )}
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default OrdersTab;
