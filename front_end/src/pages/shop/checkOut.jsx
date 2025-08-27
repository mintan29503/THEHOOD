import { useCart } from "@/context/CartContext";
import { TrashIcon, PlusCircleIcon } from "@heroicons/react/24/outline";
import {
  addToast,
  Button,
  Input,
  Select,
  SelectItem,
  Spinner,
  Checkbox,
  RadioGroup,
  Radio,
} from "@heroui/react";
import { useState, useEffect } from "react";
import axios from "@/utils/axios.customize";
import SuccessNotification from "@/components/shop/SuccessNotification";
import { useUser } from "@/context/UserContext";
import { useNavigate } from "react-router-dom";

// Tạo axios instance riêng để tránh ảnh hưởng cấu hình toàn cục
const provinceApi = axios.create({
  baseURL: "https://provinces.open-api.vn/api",
  withCredentials: false,
});

const formatPrice = (price) => {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "₫";
};

export const CheckOut = () => {
  const { cartState, removeFromCart, updateQuantity, clearCart } = useCart();
  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [ward, setWard] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [orderNote, setOrderNote] = useState("");
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const { user, setUser } = useUser();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState("new");
  const [isNewAddress, setIsNewAddress] = useState(true);
  const [saveAsNewAddress, setSaveAsNewAddress] = useState(true);
  const [isAddressModified, setIsAddressModified] = useState(false);
  const [isLoadingFromSaved, setIsLoadingFromSaved] = useState(false);

  useEffect(() => {
    const fetchSavedAddresses = async () => {
      if (user && user._id) {
        try {
          setLoadingAddresses(true);
          const response = await axios.get("/api/addresses");
          setSavedAddresses(response.data);

          const defaultAddress = response.data.find((addr) => addr.isDefault);
          if (defaultAddress) {
            setSelectedAddressId(defaultAddress._id);
            fillAddressForm(defaultAddress);
            setIsNewAddress(false);
          }
        } catch (error) {
          console.error("Error fetching saved addresses:", error);
        } finally {
          setLoadingAddresses(false);
        }
      }
    };

    fetchSavedAddresses();
  }, [user]);

  useEffect(() => {
    provinceApi
      .get("/p/")
      .then((response) => {
        setProvinces(response.data);

        if (selectedAddressId !== "new") {
          const selectedAddress = savedAddresses.find(
            (addr) => addr._id === selectedAddressId
          );
          if (selectedAddress) {
            fillAddressForm(selectedAddress);
          }
        }
      })
      .catch((error) => {
        console.error("Error fetching provinces:", error);
      });
  }, []);

  useEffect(() => {
    if (province) {
      provinceApi
        .get(`/p/${province}?depth=2`)
        .then((response) => {
          setDistricts(response.data.districts);
          if ((isAddressModified || isNewAddress) && !isLoadingFromSaved) {
            setWard("");
          }
        })
        .catch((error) => {
          console.error("Error fetching districts:", error);
        });
    }
  }, [province]);

  useEffect(() => {
    if (district) {
      provinceApi
        .get(`/d/${district}?depth=2`)
        .then((response) => {
          setWards(response.data.wards);
          if ((isAddressModified || isNewAddress) && !isLoadingFromSaved) {
            setWard("");
          }
        })
        .catch((error) => {
          console.error("Error fetching wards:", error);
        });
    }
  }, [district]);

  const fillAddressForm = async (selectedAddress) => {
    if (!selectedAddress) return;

    try {
      setIsLoadingFromSaved(true);

      setIsAddressModified(false);

      setCustomerName(selectedAddress.name || "");
      setPhoneNumber(selectedAddress.phone || "");
      setAddress(selectedAddress.addrDsc || "");

      let provincesList = provinces;
      if (provincesList.length === 0) {
        const response = await provinceApi.get("/p/");
        provincesList = response.data;
        setProvinces(provincesList);
      }

      const selectedProvince = provincesList.find(
        (p) =>
          p.name
            .toLowerCase()
            .includes(selectedAddress.province.toLowerCase()) ||
          selectedAddress.province.toLowerCase().includes(p.name.toLowerCase())
      );

      if (selectedProvince) {
        const provinceCode = selectedProvince.code.toString();
        console.log(
          `Found province: ${selectedProvince.name} (${provinceCode})`
        );

        setProvince(provinceCode);

        const districtResp = await provinceApi.get(
          `/p/${provinceCode}?depth=2`
        );
        const districtsList = districtResp.data.districts;
        setDistricts(districtsList);

        await new Promise((resolve) => setTimeout(resolve, 100));

        const selectedDistrict = districtsList.find(
          (d) =>
            d.name
              .toLowerCase()
              .includes(selectedAddress.district.toLowerCase()) ||
            selectedAddress.district
              .toLowerCase()
              .includes(d.name.toLowerCase())
        );

        if (selectedDistrict) {
          const districtCode = selectedDistrict.code.toString();
          console.log(
            `Found district: ${selectedDistrict.name} (${districtCode})`
          );

          setDistrict(districtCode);

          const wardResp = await provinceApi.get(`/d/${districtCode}?depth=2`);
          const wardsList = wardResp.data.wards;
          setWards(wardsList);

          await new Promise((resolve) => setTimeout(resolve, 100));

          const selectedWard = wardsList.find(
            (w) =>
              w.name
                .toLowerCase()
                .includes(selectedAddress.ward.toLowerCase()) ||
              selectedAddress.ward.toLowerCase().includes(w.name.toLowerCase())
          );

          if (selectedWard) {
            const wardCode = selectedWard.code.toString();
            console.log(`Found ward: ${selectedWard.name} (${wardCode})`);
            setWard(wardCode);
          }
        }
      }
    } catch (error) {
      console.error("Error filling address form:", error);
    } finally {
      setTimeout(() => {
        setIsLoadingFromSaved(false);
      }, 500);
    }
  };

  const handleSelectAddress = async (e) => {
    const addressId = e.target.value;

    if (addressId !== "new" && addressId !== selectedAddressId) {
      setIsAddressModified(false);
    }

    setSelectedAddressId(addressId);

    if (addressId === "new") {
      setCustomerName(user?.name || "");
      setPhoneNumber(user?.phone || "");
      setProvince("");
      setDistrict("");
      setWard("");
      setAddress("");
      setIsNewAddress(true);
      setSaveAsNewAddress(true);
    } else {
      const selectedAddress = savedAddresses.find(
        (addr) => addr._id === addressId
      );
      if (selectedAddress) {
        try {
          setIsNewAddress(false);
          setSaveAsNewAddress(false);
          setIsLoadingFromSaved(true);

          const toastId = addToast({
            title: "Đang tải địa chỉ",
            description: "Vui lòng đợi trong giây lát...",
            color: "info",
            timeout: 1000,
          });

          setProvince("");
          setDistrict("");
          setWard("");

          await new Promise((resolve) => setTimeout(resolve, 100));

          await fillAddressForm(selectedAddress);
        } catch (err) {
          console.error("Error filling address form:", err);
          addToast({
            title: "Lỗi",
            description:
              "Không thể điền thông tin địa chỉ. Vui lòng thử lại hoặc nhập thủ công.",
            color: "danger",
            timeout: 3000,
          });
        } finally {
          setTimeout(() => {
            setIsLoadingFromSaved(false);
          }, 500);
        }
      }
    }
  };

  const handleAddressFieldChange = () => {
    if (!isNewAddress && selectedAddressId !== "new") {
      setIsAddressModified(true);
      setSelectedAddressId("new");
      setIsNewAddress(true);
      setSaveAsNewAddress(true);

      addToast({
        title: "Chỉnh sửa địa chỉ",
        description:
          "Đang chỉnh sửa địa chỉ mới. Địa chỉ này sẽ được lưu lại trừ khi bạn bỏ chọn 'Lưu địa chỉ này cho lần sau'.",
        color: "info",
        timeout: 3000,
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!customerName) errors.customerName = "Vui lòng nhập tên của bạn";
    if (!phoneNumber) errors.phoneNumber = "Vui lòng nhập số điện thoại";
    else if (!/^(0|84)[0-9]{9}$/.test(phoneNumber))
      errors.phoneNumber = "Số điện thoại không hợp lệ";

    if (!province) errors.province = "Vui lòng chọn tỉnh/thành phố";
    if (!district) errors.district = "Vui lòng chọn quận/huyện";
    if (!ward) errors.ward = "Vui lòng chọn phường/xã";
    if (!address) errors.address = "Vui lòng nhập địa chỉ";
    if (!paymentMethod)
      errors.paymentMethod = "Vui lòng chọn phương thức thanh toán";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOrder = () => {
    if (validateForm() && cartState.items.length > 0) {
      processOrder();
    } else {
      addToast({
        title: "Lỗi",
        description: "Vui lòng điền đầy đủ thông tin trước khi đặt hàng",
        color: "danger",
        timeout: 3000,
      });
    }
  };

  const processOrder = async () => {
    setIsProcessing(true);

    try {
      const orderData = {
        ...(selectedAddressId !== "new" && {
          shippingAddressId: selectedAddressId,
        }),
        address: {
          name: customerName,
          phone: phoneNumber,
          province:
            provinces.find((p) => p.code.toString() === province)?.name || "",
          district:
            districts.find((d) => d.code.toString() === district)?.name || "",
          ward: wards.find((w) => w.code.toString() === ward)?.name || "",
          addrDsc: address,
        },
        items: cartState.items,
        totalPrice: cartState.totalPrice,
        paymentMethod: paymentMethod.target
          ? paymentMethod.target.value
          : paymentMethod,
        note: orderNote,
        userId: user?._id,
        isSave: saveAsNewAddress,
      };

      console.log("Sending order data:", orderData);

      const response = await axios.post("/api/orders", orderData);
      console.log("Server response:", response.data);

      if (!response.data) {
        throw new Error("Không nhận được phản hồi từ server");
      }

      const selectedPaymentMethod = paymentMethod.target
        ? paymentMethod.target.value
        : paymentMethod;

      if (selectedPaymentMethod === "cod") {
        clearCart();
        navigate("/success");
      } else if (selectedPaymentMethod === "momo") {
        if (!response.data.paymentInfo?.payUrl) {
          throw new Error("Không nhận được URL thanh toán từ MoMo");
        }
        window.location.href = response.data.paymentInfo.payUrl;
      }
    } catch (error) {
      console.error("Error creating order:", error);
      console.error("Error details:", error.response?.data);
      addToast({
        title: "Lỗi",
        description:
          error.response?.data?.msg ||
          error.message ||
          "Có lỗi xảy ra khi tạo đơn hàng",
        color: "danger",
        timeout: 4000,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const paymentMethods = [
    { code: "cod", name: "Thanh toán khi nhận hàng (COD)" },
    { code: "momo", name: "Ví MoMo" },
  ];

  return (
    <div className="container mx-auto py-6">
      {showSuccess ? (
        <SuccessNotification onClose={() => setShowSuccess(false)} />
      ) : (
        <>
          <h1 className="text-center text-3xl font-bold my-6">
            Xác nhận đơn hàng
          </h1>

          <div className="container mx-auto px-40 py-10 grid gap-10 grid-cols-[50%,50%]">
            {/* Thông tin khách hàng */}
            <div>
              <h2 className="text-xl font-bold mb-4">Thông tin khách hàng</h2>

              {user && savedAddresses.length > 0 && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chọn địa chỉ đã lưu
                  </label>
                  {loadingAddresses ? (
                    <div className="flex items-center space-x-2">
                      <Spinner size="sm" />
                      <span>Đang tải địa chỉ...</span>
                    </div>
                  ) : (
                    <Select
                      placeholder="Chọn địa chỉ"
                      variant="bordered"
                      value={selectedAddressId}
                      onChange={handleSelectAddress}
                      renderValue={(items) => {
                        if (selectedAddressId === "new") {
                          return <div>Thêm địa chỉ mới</div>;
                        }

                        const selectedAddr = savedAddresses.find(
                          (addr) => addr._id === selectedAddressId
                        );
                        if (!selectedAddr) return <div>Chọn địa chỉ</div>;

                        const fullAddress = `${selectedAddr.name} - ${
                          selectedAddr.phone
                        } (${selectedAddr.addrDsc}, ${selectedAddr.ward}, ${
                          selectedAddr.district
                        }, ${selectedAddr.province})${
                          selectedAddr.isDefault ? " (Mặc định)" : ""
                        }`;

                        return (
                          <div className="truncate max-w-full">
                            {fullAddress}
                          </div>
                        );
                      }}
                    >
                      <SelectItem
                        key="new"
                        value="new"
                        startContent={<PlusCircleIcon className="w-5 h-5" />}
                      >
                        Thêm địa chỉ mới
                      </SelectItem>
                      {savedAddresses.map((addr) => (
                        <SelectItem key={addr._id} value={addr._id}>
                          <div className="">
                            {addr.name} - {addr.phone} ({addr.addrDsc},{" "}
                            {addr.ward}, {addr.district}, {addr.province})
                            {addr.isDefault && " (Mặc định)"}
                          </div>
                        </SelectItem>
                      ))}
                    </Select>
                  )}
                </div>
              )}

              <div className="mb-4">
                <Input
                  type="text"
                  label="Tên người nhận"
                  variant="bordered"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    handleAddressFieldChange();
                  }}
                  required
                  isInvalid={!!formErrors.customerName}
                  errorMessage={formErrors.customerName}
                />
              </div>

              <div className="mb-4">
                <Input
                  type="text"
                  label="Số điện thoại"
                  variant="bordered"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    handleAddressFieldChange();
                  }}
                  required
                  isInvalid={!!formErrors.phoneNumber}
                  errorMessage={formErrors.phoneNumber}
                />
              </div>

              <h2 className="text-xl font-bold mb-4">Hình thức nhận hàng</h2>
              <div className="mb-4">
                <Select
                  label="Tỉnh/Thành phố"
                  variant="bordered"
                  value={province}
                  selectedKeys={province ? [province] : []}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    console.log("Province changed:", e.target.value);
                    handleAddressFieldChange();
                  }}
                  isInvalid={!!formErrors.province}
                  errorMessage={formErrors.province}
                >
                  {provinces.map((prov) => (
                    <SelectItem
                      key={prov.code.toString()}
                      value={prov.code.toString()}
                    >
                      {prov.name}
                    </SelectItem>
                  ))}
                </Select>
              </div>

              <div className="mb-4">
                <Select
                  label="Quận/Huyện"
                  variant="bordered"
                  value={district}
                  selectedKeys={district ? [district] : []}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    handleAddressFieldChange();
                  }}
                  isDisabled={!province}
                  isInvalid={!!formErrors.district}
                  errorMessage={formErrors.district}
                >
                  {districts.map((dist) => (
                    <SelectItem
                      key={dist.code.toString()}
                      value={dist.code.toString()}
                    >
                      {dist.name}
                    </SelectItem>
                  ))}
                </Select>
              </div>

              <div className="mb-4">
                <Select
                  label="Phường/Xã"
                  variant="bordered"
                  value={ward}
                  selectedKeys={ward ? [ward] : []}
                  onChange={(e) => {
                    setWard(e.target.value);
                    handleAddressFieldChange();
                  }}
                  isDisabled={!district}
                  isInvalid={!!formErrors.ward}
                  errorMessage={formErrors.ward}
                >
                  {wards.map((w) => (
                    <SelectItem
                      key={w.code.toString()}
                      value={w.code.toString()}
                    >
                      {w.name}
                    </SelectItem>
                  ))}
                </Select>
              </div>

              <div className="mb-4">
                <Input
                  type="text"
                  label="Địa chỉ nhận hàng"
                  variant="bordered"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    handleAddressFieldChange();
                  }}
                  required
                  isInvalid={!!formErrors.address}
                  errorMessage={formErrors.address}
                />
              </div>

              {user && (isAddressModified || selectedAddressId === "new") && (
                <div className="mb-4">
                  <Checkbox
                    isSelected={saveAsNewAddress}
                    onChange={(e) => setSaveAsNewAddress(e.target.checked)}
                  >
                    Lưu địa chỉ này cho lần sau
                  </Checkbox>
                </div>
              )}

              <h2 className="text-xl font-bold mb-4">Phương thức thanh toán</h2>
              <div className="mb-4">
                <RadioGroup
                  label="Chọn phương thức thanh toán"
                  onValueChange={setPaymentMethod}
                  orientation="vertical"
                  defaultValue="cod"
                >
                  {paymentMethods.map((method) => (
                    <Radio key={method.code} value={method.code}>
                      {method.name}
                    </Radio>
                  ))}
                </RadioGroup>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ghi chú đơn hàng
                </label>
                <textarea
                  className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-black"
                  rows="3"
                  placeholder="Ghi chú về đơn hàng, ví dụ: thời gian hay chỉ dẫn địa điểm giao hàng chi tiết"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                ></textarea>
              </div>
            </div>

            <div className="">
              <h2 className="text-xl font-bold mb-4">Chi tiết thanh toán</h2>
              <div className="mb-4">
                <table className="table w-full text-gray-900 z-1">
                  <thead className="sticky top-0 bg-white z-10">
                    <tr className="text-gray-900">
                      <th>#</th>
                      <th>Product</th>
                      <th>Details</th>
                      <th>Quantity</th>
                      <th>Total</th>
                      <th className="text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cartState.items.map((item, index) => (
                      <tr key={item.variationId}>
                        <th>{index + 1}</th>
                        <td>
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 object-cover"
                          />
                        </td>
                        <td>
                          <div className="flex-1 ml-4">
                            <span className="text-sm font-bold truncate max-w-[150px] block">
                              {item.name}
                            </span>
                            <span className="block text-sm text-gray-500">
                              {item.color} / Size {item.size}
                            </span>
                            <span className="block text-sm">
                              {formatPrice(item.price)}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="bg">
                            <button
                              className="bg-gray-100 w-6 rounded-s-md"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.variationId,
                                  item.quantity - 1
                                )
                              }
                              aria-label={`Giảm số lượng sản phẩm ${item.name}`}
                            >
                              -
                            </button>
                            <span className="">{item.quantity}</span>
                            <button
                              className="bg-gray-100 w-6 rounded-e-md"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.variationId,
                                  item.quantity + 1
                                )
                              }
                              aria-label={`Tăng số lượng sản phẩm ${item.name}`}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="text-sm ">
                          {formatPrice(item.price * item.quantity)}
                        </td>
                        <td className="text-center">
                          <button
                            onClick={() =>
                              removeFromCart(item.productId, item.variationId)
                            }
                            className="ml-4"
                            aria-label={`Xóa sản phẩm ${item.name} khỏi giỏ hàng`}
                          >
                            <TrashIcon className="w-6 h-6 text-gray-900" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="font-bold mb-4">
                <span>Tổng: {formatPrice(cartState.totalPrice)}</span>
              </div>

              <Button
                className="w-full bg-black text-white py-3 rounded-none"
                onPress={handleOrder}
                disabled={cartState.items.length === 0 || isProcessing}
                isLoading={isProcessing}
              >
                Đặt hàng
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
