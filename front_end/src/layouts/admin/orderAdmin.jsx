import axios from "@/utils/axios.customize";
import { useEffect, useState } from "react";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  useDisclosure,
  Spinner,
  addToast,
  Select,
  SelectItem,
  Input,
  Tooltip,
} from "@heroui/react";
import {
  MagnifyingGlassIcon,
  EyeIcon,
  ArrowPathIcon,
  CommandLineIcon,
  FolderOpenIcon,
  ForwardIcon,
  InformationCircleIcon,
  ArrowRightCircleIcon,
  ArrowUpOnSquareIcon,
  ArrowUpOnSquareStackIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";

export const OrderAdmin = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingBtn, setLoadingBtn] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [filteredOrders, setFilteredOrders] = useState([]);

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await axios.get("/api/orders");
        setOrders(response.data);
        console.log("Orders:", response.data);
      } catch (error) {
        console.error("Lỗi khi lấy danh sách đơn hàng:", error);
        addToast({
          title: "Error",
          description: "Failed to fetch orders",
          color: "danger",
          timeout: 2000,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    if (!orders.length) return;

    let result = [...orders];

    if (searchTerm.trim()) {
      result = result.filter(
        (order) =>
          order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (order.user &&
            order.user.name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (statusFilter) {
      result = result.filter((order) => order.status === statusFilter);
    }

    setFilteredOrders(result);
  }, [orders, searchTerm, statusFilter]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
  };

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    onOpen();
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setLoadingBtn(true);
      const response = await axios.put(`/api/orders/${orderId}/status`, {
        status: newStatus,
      });

      setOrders(
        orders.map((order) =>
          order._id === orderId ? { ...order, status: newStatus } : order
        )
      );

      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }

      addToast({
        title: "Update Status",
        description: "Order status updated successfully",
        color: "success",
        timeout: 2000,
      });
    } catch (error) {
      console.error("Error updating order status:", error);
      addToast({
        title: "Error",
        description: "Failed to update order status",
        color: "danger",
        timeout: 2000,
      });
    } finally {
      setLoadingBtn(false);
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
    return new Date(dateString).toLocaleDateString("en-US", options);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  return (
    <div className="h-full flex flex-col">
      {loading ? (
        <div className="flex justify-center items-center h-screen">
          <Spinner />
        </div>
      ) : (
        <div className="flex flex-col h-full">
          <div className="bg-white p-4 mb-2 rounded-lg shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Input
                  type="text"
                  placeholder="Search by order ID or customer name"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  variant="bordered"
                  startContent={
                    <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
                  }
                />
              </div>

              <div>
                <Select
                  placeholder="All statuses"
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                  variant="bordered"
                  selectedKeys={statusFilter ? [statusFilter] : []}
                >
                  <SelectItem key="" value="">
                    All statuses
                  </SelectItem>
                  <SelectItem key="Pending" value="Pending">
                    Pending
                  </SelectItem>
                  <SelectItem key="Processing" value="Processing">
                    Processing
                  </SelectItem>
                  <SelectItem key="Shipped" value="Shipped">
                    Shipped
                  </SelectItem>
                  <SelectItem key="Delivered" value="Delivered">
                    Delivered
                  </SelectItem>
                  <SelectItem key="Cancelled" value="Cancelled">
                    Cancelled
                  </SelectItem>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  color="default"
                  variant="flat"
                  onPress={clearFilters}
                  className="bg-gray-900 text-white font-medium"
                >
                  Clear filters
                </Button>
              </div>
            </div>

            <div className="mt-2 text-sm text-gray-500">
              Showing {filteredOrders.length} of {orders.length} orders
            </div>
          </div>

          <div className="flex-grow overflow-hidden">
            <div className="h-[calc(100vh-180px)] overflow-auto scrollbar-hide">
              <table className="table w-full text-gray-900 table-pin-rows table-pin-cols">
                <thead className="sticky top-0 bg-white z-10">
                  <tr className="text-gray-900 text-xl">
                    <th className="w-[5%] text-center">#</th>
                    <th className="w-[15%] text-center">Order ID</th>
                    <th className="w-[15%] text-center">Customer</th>
                    <th className="w-[15%] text-center">Date</th>
                    <th className="w-[10%] text-center">Total</th>
                    <th className="w-[15%] text-center">Status</th>
                    <th className="w-[10%] text-center">Payment</th>
                    <th className="w-[15%] text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order, index) => (
                    <tr key={order._id}>
                      <th className="text-center">{index + 1}</th>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          <span className="text-sm font-mono">
                            {order._id.substring(order._id.length - 8)}
                          </span>
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {order.user ? order.user.name : "Unknown"}
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex justify-center items-center">
                          {formatDate(order.orderDate)}
                        </div>
                      </td>
                      <td className="text-center">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="text-center">
                        <div
                          className={`badge ${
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
                          {order.status}
                        </div>
                      </td>
                      <td className="text-center">{order.paymentMethod}</td>
                      <td className="text-center">
                        <div className="flex space-x-2 items-center justify-center">
                          <div onClick={() => handleViewOrder(order)}>
                            <Tooltip
                              key="view-order"
                              color="foreground"
                              content="View Order"
                              placement="top"
                            >
                              <InformationCircleIcon className="w-6 cursor-pointer" />
                            </Tooltip>
                          </div>
                          <div>
                            <Tooltip
                              key="update-status"
                              color="foreground"
                              content={
                                order.status === "Delivered" ||
                                order.status === "Cancelled"
                                  ? "Cannot update final status"
                                  : "Update Status"
                              }
                              placement="top"
                            >
                              <ArrowUpOnSquareStackIcon
                                className={`w-6 ${
                                  order.status === "Delivered" ||
                                  order.status === "Cancelled"
                                    ? "text-gray-300 cursor-not-allowed"
                                    : "cursor-pointer"
                                }`}
                                onClick={() => {
                                  if (
                                    order.status !== "Delivered" &&
                                    order.status !== "Cancelled"
                                  ) {
                                    const newStatus =
                                      order.status === "Pending"
                                        ? "Processing"
                                        : order.status === "Processing"
                                        ? "Shipped"
                                        : order.status === "Shipped"
                                        ? "Delivered"
                                        : "Delivered";
                                    updateOrderStatus(order._id, newStatus);
                                  }
                                }}
                              />
                            </Tooltip>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredOrders.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No orders found matching your search criteria.
                </div>
              )}
            </div>
          </div>

          <>
            <Modal
              backdrop="opaque"
              classNames={{
                backdrop:
                  "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20",
              }}
              isOpen={isOpen}
              onOpenChange={onOpenChange}
              size="4xl"
            >
              <ModalContent>
                {(onClose) => (
                  <>
                    <ModalHeader className="flex flex-col gap-1">
                      Order Details - #
                      {selectedOrder?._id.substring(
                        selectedOrder?._id.length - 8
                      )}
                    </ModalHeader>
                    <ModalBody>
                      {selectedOrder && (
                        <div className="space-y-6">
                          {/* Thông tin đơn hàng */}
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-gray-50 p-4 rounded-lg">
                              <h3 className="font-medium text-lg mb-2">
                                Order Information
                              </h3>
                              <div className="space-y-2">
                                <p>
                                  <span className="font-medium">Order ID:</span>{" "}
                                  {selectedOrder._id}
                                </p>
                                <p>
                                  <span className="font-medium">Date:</span>{" "}
                                  {formatDate(selectedOrder.orderDate)}
                                </p>
                                <p>
                                  <span className="font-medium">Status:</span>
                                  <span
                                    className={`ml-2 badge ${
                                      selectedOrder.status === "Pending"
                                        ? "bg-yellow-100 text-yellow-800"
                                        : selectedOrder.status === "Processing"
                                        ? "bg-blue-100 text-blue-800"
                                        : selectedOrder.status === "Shipped"
                                        ? "bg-purple-100 text-purple-800"
                                        : selectedOrder.status === "Delivered"
                                        ? "bg-green-100 text-green-800"
                                        : "bg-red-100 text-red-800"
                                    } px-3 py-1 rounded-full text-xs font-medium`}
                                  >
                                    {selectedOrder.status}
                                  </span>
                                </p>
                                <p>
                                  <span className="font-medium">
                                    Payment Method:
                                  </span>{" "}
                                  {selectedOrder.paymentMethod}
                                </p>
                                <p>
                                  <span className="font-medium">
                                    Total Amount:
                                  </span>{" "}
                                  {formatCurrency(selectedOrder.totalAmount)}
                                </p>
                                {selectedOrder.note && (
                                  <p>
                                    <span className="font-medium">
                                      Order Note:
                                    </span>{" "}
                                    <span className="text-gray-800 italic">
                                      "{selectedOrder.note}"
                                    </span>
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg">
                              <h3 className="font-medium text-lg mb-2">
                                Customer Information
                              </h3>
                              <div className="space-y-2">
                                <p>
                                  <span className="font-medium">Name:</span>{" "}
                                  {selectedOrder.user?.name || "Unknown"}
                                </p>
                                <p>
                                  <span className="font-medium">Email:</span>{" "}
                                  {selectedOrder.user?.email || "Unknown"}
                                </p>
                              </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg">
                              <h3 className="font-medium text-lg mb-2">
                                Shipping Address
                              </h3>
                              <div className="space-y-2">
                                <p>
                                  <span className="font-medium">Name:</span>{" "}
                                  {selectedOrder.shippingAddress?.name}
                                </p>
                                <p>
                                  <span className="font-medium">Phone:</span>{" "}
                                  {selectedOrder.shippingAddress?.phone}
                                </p>
                                <p>
                                  <span className="font-medium">Address:</span>{" "}
                                  {selectedOrder.shippingAddress?.addrDsc}
                                </p>
                                <p>
                                  <span className="font-medium">Ward:</span>{" "}
                                  {selectedOrder.shippingAddress?.ward}
                                </p>
                                <p>
                                  <span className="font-medium">District:</span>{" "}
                                  {selectedOrder.shippingAddress?.district}
                                </p>
                                <p>
                                  <span className="font-medium">Province:</span>{" "}
                                  {selectedOrder.shippingAddress?.province}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="font-medium text-lg mb-4">
                              Order Items
                            </h3>
                            <div className="overflow-auto max-h-[300px] scrollbar-hide">
                              <table className="table w-full">
                                <thead className="sticky top-0 bg-gray-50 z-10">
                                  <tr>
                                    <th className="text-left">Product</th>
                                    <th className="text-center">Variation</th>
                                    <th className="text-center">Price</th>
                                    <th className="text-center">Quantity</th>
                                    <th className="text-right">Subtotal</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {selectedOrder.orderItems.map(
                                    (item, index) => {
                                      const variation =
                                        selectedOrder.variations.find(
                                          (v) => v._id === item.variationId
                                        );
                                      const product =
                                        selectedOrder.products.find(
                                          (p) =>
                                            variation &&
                                            p._id === variation.productId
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
                                            {formatCurrency(
                                              item.priceAtPurchase
                                            )}
                                          </td>
                                          <td className="text-center">
                                            {item.quantity}
                                          </td>
                                          <td className="text-right">
                                            {formatCurrency(
                                              item.priceAtPurchase *
                                                item.quantity
                                            )}
                                          </td>
                                        </tr>
                                      );
                                    }
                                  )}
                                </tbody>
                                <tfoot className="border-t">
                                  <tr>
                                    <td
                                      colSpan="4"
                                      className="text-right font-medium"
                                    >
                                      Total:
                                    </td>
                                    <td className="text-right font-medium">
                                      {formatCurrency(
                                        selectedOrder.totalAmount
                                      )}
                                    </td>
                                  </tr>
                                </tfoot>
                              </table>
                            </div>
                          </div>

                          <div className="bg-gray-50 p-4 rounded-lg">
                            <h3 className="font-medium text-lg mb-3">
                              Update Order Status
                            </h3>
                            <div className="flex space-x-2">
                              <Select
                                className="flex-grow"
                                selectedKeys={[selectedOrder.status]}
                                onChange={(e) =>
                                  setSelectedOrder({
                                    ...selectedOrder,
                                    status: e.target.value,
                                  })
                                }
                              >
                                <SelectItem key="Pending" value="Pending">
                                  Pending
                                </SelectItem>
                                <SelectItem key="Processing" value="Processing">
                                  Processing
                                </SelectItem>
                                <SelectItem key="Shipped" value="Shipped">
                                  Shipped
                                </SelectItem>
                                <SelectItem key="Delivered" value="Delivered">
                                  Delivered
                                </SelectItem>
                                <SelectItem key="Cancelled" value="Cancelled">
                                  Cancelled
                                </SelectItem>
                              </Select>
                              <Button
                                className="bg-gray-900 text-white"
                                onPress={() =>
                                  updateOrderStatus(
                                    selectedOrder._id,
                                    selectedOrder.status,
                                    onClose()
                                  )
                                }
                                isLoading={loadingBtn}
                              >
                                Update Status
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </ModalBody>
                    <ModalFooter>
                      <Button
                        color="danger"
                        className="font-medium"
                        variant="light"
                        onPress={onClose}
                      >
                        Close
                      </Button>
                    </ModalFooter>
                  </>
                )}
              </ModalContent>
            </Modal>
          </>
        </div>
      )}
    </div>
  );
};
