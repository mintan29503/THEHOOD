import { useState, useEffect } from "react";
import {
  Button,
  Input,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Checkbox,
  addToast,
  Select,
  SelectItem,
  Tooltip,
  Spinner,
  Popover,
  PopoverContent,
} from "@heroui/react";
import {
  PlusIcon,
  UserCircleIcon,
  PhoneIcon,
  HomeIcon,
  PencilIcon,
  TrashIcon,
  MapPinIcon,
  CheckBadgeIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import axios from "@/utils/axios.customize";

const provinceApi = axios.create({
  baseURL: "https://provinces.open-api.vn/api",
  withCredentials: false,
});

const AddressesTab = ({ user }) => {
  const {
    isOpen: isAddressModalOpen,
    onOpen: onAddressModalOpen,
    onOpenChange: onAddressModalOpenChange,
  } = useDisclosure();

  const {
    isOpen: isDetailModalOpen,
    onOpen: onDetailModalOpen,
    onOpenChange: onDetailModalOpenChange,
  } = useDisclosure();
  const {
    isOpen: isDeleteModalOpen,
    onOpen: onDeleteModalOpen,
    onOpenChange: onDeleteModalOpenChange,
  } = useDisclosure();
  const [viewingAddress, setViewingAddress] = useState(null);
  const [addressToDelete, setAddressToDelete] = useState(null);

  const handleViewAddress = (address) => {
    setViewingAddress(address);

    const provinceObj = provinces.find((p) => p.name === address.province);
    let provinceCode = "";

    if (provinceObj) {
      provinceCode = provinceObj.code.toString();

      provinceApi.get(`/p/${provinceCode}?depth=2`).then((response) => {
        setDistricts(response.data.districts);

        const districtObj = response.data.districts.find(
          (d) => d.name === address.district
        );

        if (districtObj) {
          const districtCode = districtObj.code.toString();

          provinceApi.get(`/d/${districtCode}?depth=2`).then((response) => {
            setWards(response.data.wards);

            const wardObj = response.data.wards.find(
              (w) => w.name === address.ward
            );
            const wardCode = wardObj ? wardObj.code.toString() : "";

            setAddressForm({
              name: address.name,
              phone: address.phone,
              province: provinceCode,
              district: districtCode,
              ward: wardCode,
              addrDsc: address.addrDsc,
              isDefault: address.isDefault,
            });
          });
        }
      });
    }

    onDetailModalOpen();
  };

  const [deleteAddressId, setDeleteAddressId] = useState(null);

  const [editingAddress, setEditingAddress] = useState(null);
  const [addressForm, setAddressForm] = useState({
    name: "",
    phone: "",
    province: "",
    district: "",
    ward: "",
    addrDsc: "",
    isDefault: false,
  });
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [addressErrors, setAddressErrors] = useState({});
  const [addressLoading, setAddressLoading] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [defaultAddressId, setDefaultAddressId] = useState("");

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoadingAddresses(true);
      const response = await axios.get("/api/addresses");
      setAddresses(response.data);

      const defaultAddress = response.data.find((addr) => addr.isDefault);
      if (defaultAddress) {
        setDefaultAddressId(defaultAddress._id);
      }
    } catch (error) {
      console.error("Error fetching addresses:", error);
      addToast({
        title: "Lỗi",
        description: "Không thể tải danh sách địa chỉ",
        color: "danger",
        timeout: 4000,
      });
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    provinceApi
      .get("/p/")
      .then((response) => {
        setProvinces(response.data);
      })
      .catch((error) => {
        console.error("Error fetching provinces:", error);
      });
  }, []);

  useEffect(() => {
    if (addressForm.province) {
      setAddressLoading(true);
      provinceApi
        .get(`/p/${addressForm.province}?depth=2`)
        .then((response) => {
          setDistricts(response.data.districts);

          if (
            !editingAddress ||
            (editingAddress &&
              editingAddress.province !==
                provinces.find(
                  (p) => p.code.toString() === addressForm.province
                )?.name)
          ) {
            setAddressForm((prev) => ({
              ...prev,
              district: "",
              ward: "",
            }));
          }
        })
        .catch((error) => {
          console.error("Error fetching districts:", error);
          addToast({
            title: "Lỗi",
            description: "Không thể tải danh sách quận/huyện",
            color: "danger",
            timeout: 3000,
          });
        })
        .finally(() => {
          setAddressLoading(false);
        });
    }
  }, [addressForm.province]);

  useEffect(() => {
    if (addressForm.district) {
      setAddressLoading(true);
      provinceApi
        .get(`/d/${addressForm.district}?depth=2`)
        .then((response) => {
          setWards(response.data.wards);

          if (
            !editingAddress ||
            (editingAddress &&
              editingAddress.district !==
                districts.find(
                  (d) => d.code.toString() === addressForm.district
                )?.name)
          ) {
            setAddressForm((prev) => ({
              ...prev,
              ward: "",
            }));
          }
        })
        .catch((error) => {
          console.error("Error fetching wards:", error);
          addToast({
            title: "Lỗi",
            description: "Không thể tải danh sách phường/xã",
            color: "danger",
            timeout: 3000,
          });
        })
        .finally(() => {
          setAddressLoading(false);
        });
    }
  }, [addressForm.district]);

  const handleAddAddress = () => {
    setEditingAddress(null);
    setAddressForm({
      name: user?.name || "",
      phone: user?.phone || "",
      province: "",
      district: "",
      ward: "",
      addrDsc: "",
      isDefault: addresses.length === 0 || false,
    });
    setAddressErrors({});
    onAddressModalOpen();
  };

  const handleEditAddress = async (address) => {
    try {
      setEditingAddress(address);
      setAddressLoading(true);

      setAddressErrors({});

      setAddressForm({
        name: address.name,
        phone: address.phone,
        province: "",
        district: "",
        ward: "",
        addrDsc: address.addrDsc,
        isDefault: address.isDefault,
      });

      const provinceObj = provinces.find(
        (p) =>
          p.name.toLowerCase() === address.province.toLowerCase() ||
          p.name.toLowerCase().includes(address.province.toLowerCase()) ||
          address.province.toLowerCase().includes(p.name.toLowerCase())
      );

      if (provinceObj) {
        const provinceCode = provinceObj.code.toString();

        setAddressForm((prev) => ({
          ...prev,
          province: provinceCode,
        }));

        const districtResponse = await provinceApi.get(
          `/p/${provinceCode}?depth=2`
        );
        const districtsList = districtResponse.data.districts;
        setDistricts(districtsList);

        const districtObj = districtsList.find(
          (d) =>
            d.name.toLowerCase() === address.district.toLowerCase() ||
            d.name.toLowerCase().includes(address.district.toLowerCase()) ||
            address.district.toLowerCase().includes(d.name.toLowerCase())
        );

        if (districtObj) {
          const districtCode = districtObj.code.toString();

          setAddressForm((prev) => ({
            ...prev,
            district: districtCode,
          }));

          const wardResponse = await provinceApi.get(
            `/d/${districtCode}?depth=2`
          );
          const wardsList = wardResponse.data.wards;
          setWards(wardsList);

          const wardObj = wardsList.find(
            (w) =>
              w.name.toLowerCase() === address.ward.toLowerCase() ||
              w.name.toLowerCase().includes(address.ward.toLowerCase()) ||
              address.ward.toLowerCase().includes(w.name.toLowerCase())
          );

          if (wardObj) {
            const wardCode = wardObj.code.toString();

            setAddressForm((prev) => ({
              ...prev,
              ward: wardCode,
            }));
          }
        }
      }

      onAddressModalOpen();
    } catch (error) {
      console.error("Error loading address data:", error);
      addToast({
        title: "Lỗi",
        description: "Không thể tải thông tin địa chỉ. Vui lòng thử lại.",
        color: "danger",
        timeout: 3000,
      });
    } finally {
      setAddressLoading(false);
    }
  };

  const handleAddressChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAddressForm({
      ...addressForm,
      [name]: type === "checkbox" ? checked : value,
    });

    if (addressErrors[name]) {
      setAddressErrors({
        ...addressErrors,
        [name]: null,
      });
    }
  };

  const validateAddressForm = () => {
    const errors = {};

    if (!addressForm.name) errors.name = "Vui lòng nhập tên người nhận";

    if (!addressForm.phone) errors.phone = "Vui lòng nhập số điện thoại";
    else if (!/^(0|84)[0-9]{9}$/.test(addressForm.phone))
      errors.phone = "Số điện thoại không hợp lệ";

    if (!addressForm.province) errors.province = "Vui lòng chọn tỉnh/thành phố";
    if (!addressForm.district) errors.district = "Vui lòng chọn quận/huyện";
    if (!addressForm.ward) errors.ward = "Vui lòng chọn phường/xã";
    if (!addressForm.addrDsc) errors.addrDsc = "Vui lòng nhập địa chỉ cụ thể";

    setAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveAddress = async () => {
    if (!validateAddressForm()) {
      return;
    }

    try {
      setAddressLoading(true);

      const addressData = {
        userId: user._id,
        name: addressForm.name,
        phone: addressForm.phone,
        province: provinces.find(
          (p) => p.code.toString() === addressForm.province
        )?.name,
        district: districts.find(
          (d) => d.code.toString() === addressForm.district
        )?.name,
        ward: wards.find((w) => w.code.toString() === addressForm.ward)?.name,
        addrDsc: addressForm.addrDsc,
        isDefault: addressForm.isDefault,
      };

      let response;

      if (editingAddress) {
        response = await axios.put(
          `/api/addresses/${editingAddress._id}`,
          addressData
        );
        addToast({
          title: "Thành công",
          description: "Đã cập nhật địa chỉ",
          color: "success",
          timeout: 3000,
        });
      } else {
        response = await axios.post("/api/addresses", addressData);
        addToast({
          title: "Thành công",
          description: "Đã thêm địa chỉ mới",
          color: "success",
          timeout: 3000,
        });
      }

      onAddressModalOpenChange(false);

      fetchAddresses();
    } catch (error) {
      console.error("Error saving address:", error);
      addToast({
        title: "Lỗi",
        description: error.response?.data?.message || "Không thể lưu địa chỉ",
        color: "danger",
        timeout: 4000,
      });
    } finally {
      setAddressLoading(false);
    }
  };

  const confirmDeleteAddress = (address) => {
    setDeleteAddressId(address._id);
  };

  const handleDeleteAddress = async () => {
    try {
      setLoadingAddresses(true);
      await axios.delete(`/api/addresses/${deleteAddressId}`);

      fetchAddresses();

      addToast({
        title: "Thành công",
        description: "Đã xóa địa chỉ",
        color: "success",
        timeout: 3000,
      });

      onDeleteModalOpenChange(false);
    } catch (error) {
      console.error("Error deleting address:", error);
      addToast({
        title: "Lỗi",
        description: error.response?.data?.message || "Không thể xóa địa chỉ",
        color: "danger",
        timeout: 4000,
      });
      setLoadingAddresses(false);
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      setLoadingAddresses(true);

      setDefaultAddressId(addressId);

      const addressToUpdate = addresses.find((addr) => addr._id === addressId);
      if (!addressToUpdate) return;

      const addressData = {
        userId: user._id,
        name: addressToUpdate.name,
        phone: addressToUpdate.phone,
        province: addressToUpdate.province,
        district: addressToUpdate.district,
        ward: addressToUpdate.ward,
        addrDsc: addressToUpdate.addrDsc,
        isDefault: true,
      };

      await axios.put(`/api/addresses/${addressId}`, addressData);

      fetchAddresses();

      addToast({
        title: "Thành công",
        description: "Đã đặt địa chỉ mặc định",
        color: "success",
        timeout: 3000,
      });
    } catch (error) {
      console.error("Error setting default address:", error);
      addToast({
        title: "Lỗi",
        description:
          error.response?.data?.message || "Không thể đặt địa chỉ mặc định",
        color: "danger",
        timeout: 4000,
      });
      setLoadingAddresses(false);
    }
  };

  return (
    <div className="py-4">
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-medium text-lg mb-4">Địa chỉ của tôi</h3>

        {loadingAddresses ? (
          <div className="flex justify-center items-center py-8">
            <Spinner size="lg" />
          </div>
        ) : addresses.length > 0 ? (
          <div className="overflow-auto max-h-[400px] scrollbar-hide">
            <table className="table w-full text-gray-900">
              <thead className="sticky top-0 bg-gray-50 z-10">
                <tr className="text-gray-900">
                  <th className="w-[5%] text-left">#</th>
                  <th className="w-[25%] text-left">Tên</th>
                  <th className="w-[15%] text-left">Số điện thoại</th>
                  <th className="w-[35%] text-left">Địa chỉ</th>
                  <th className="w-[10%] text-center">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {addresses.map((address, index) => (
                  <tr key={address._id || index} className="hover:bg-gray-100">
                    <td>{index + 1}</td>
                    <td>{address.name}</td>
                    <td>{address.phone}</td>
                    <td>
                      <div className="flex items-start">
                        <span>{address.province}</span>
                      </div>
                    </td>

                    <td>
                      <div className="flex space-x-3 justify-center">
                        <Tooltip content="Xem chi tiết" color="foreground">
                          <EyeIcon
                            onClick={() => handleViewAddress(address)}
                            className="w-5 h-5"
                          />
                        </Tooltip>

                        <Tooltip content="Sửa địa chỉ" color="foreground">
                          <PencilIcon
                            className="w-5 h-5 cursor-pointer text-gray-900"
                            onClick={() => handleEditAddress(address)}
                          />
                        </Tooltip>

                        <Tooltip content="Xóa địa chỉ" color="foreground">
                          <TrashIcon
                            className="w-5 h-5 cursor-pointer text-gray-900"
                            onClick={() => confirmDeleteAddress(address)}
                          />
                        </Tooltip>

                        {deleteAddressId === address._id && (
                          <div className="fixed inset-0 z-[1000] flex items-center justify-center">
                            <div
                              className="absolute inset-0"
                              onClick={() => setDeleteAddressId(null)}
                            ></div>
                            <Popover
                              isOpen={true}
                              onOpenChange={(open) =>
                                !open && setDeleteAddressId(null)
                              }
                              className="z-[1010]"
                            >
                              <PopoverContent className="z-[1020] bg-white rounded-lg border border-gray-200">
                                <div className="px-3 py-3">
                                  <h3 className="font-semibold text-sm">
                                    Bạn có chắc muốn xóa địa chỉ này?
                                  </h3>
                                  {address.isDefault && (
                                    <p className="text-amber-600 text-xs font-medium mt-2">
                                      Lưu ý: Đây là địa chỉ mặc định của bạn!
                                    </p>
                                  )}
                                  <div className="mt-3 flex gap-2">
                                    <Button
                                      className="bg-gray-900 text-white font-normal"
                                      size="sm"
                                      onPress={() =>
                                        handleDeleteAddress(address._id)
                                      }
                                      isLoading={
                                        loadingAddresses &&
                                        deleteAddressId === address._id
                                      }
                                    >
                                      Xác nhận
                                    </Button>
                                    <Button
                                      className="bg-gray-300 text-black font-normal"
                                      size="sm"
                                      onPress={() => setDeleteAddressId(null)}
                                    >
                                      Hủy
                                    </Button>
                                  </div>
                                </div>
                              </PopoverContent>
                            </Popover>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">Bạn chưa có địa chỉ nào</p>
          </div>
        )}

        <div className="mt-6">
          <Button
            className="w-full bg-black text-white py-3 rounded-none"
            startContent={<PlusIcon className="w-5 h-5" />}
            onClick={handleAddAddress}
          >
            Thêm địa chỉ mới
          </Button>
        </div>
      </div>

      <Modal
        isOpen={isAddressModalOpen}
        onOpenChange={onAddressModalOpenChange}
        backdrop="opaque"
        classNames={{
          backdrop:
            "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20",
        }}
        size="2xl"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                {editingAddress ? "Chỉnh sửa địa chỉ" : "Thêm địa chỉ mới"}
              </ModalHeader>
              <ModalBody>
                {addressLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-50">
                    <Spinner size="lg" color="default" />
                  </div>
                )}
                {/* Rest of modal body content */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Input
                      label="Họ tên"
                      name="name"
                      value={addressForm.name}
                      onChange={handleAddressChange}
                      variant="bordered"
                      placeholder="Tên người nhận"
                      isInvalid={!!addressErrors.name}
                      errorMessage={addressErrors.name}
                      startContent={
                        <UserCircleIcon className="w-5 h-5 text-gray-400" />
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Input
                      label="Số điện thoại"
                      name="phone"
                      value={addressForm.phone}
                      onChange={handleAddressChange}
                      variant="bordered"
                      placeholder="Số điện thoại"
                      isInvalid={!!addressErrors.phone}
                      errorMessage={addressErrors.phone}
                      startContent={
                        <PhoneIcon className="w-5 h-5 text-gray-400" />
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div className="space-y-2">
                    <Select
                      label="Tỉnh/Thành phố"
                      placeholder="Chọn tỉnh/thành phố"
                      name="province"
                      value={addressForm.province}
                      selectedKeys={
                        addressForm.province ? [addressForm.province] : []
                      }
                      onChange={(e) =>
                        handleAddressChange({
                          target: { name: "province", value: e.target.value },
                        })
                      }
                      variant="bordered"
                      isInvalid={!!addressErrors.province}
                      errorMessage={addressErrors.province}
                    >
                      {provinces.map((province) => (
                        <SelectItem
                          key={province.code.toString()}
                          value={province.code.toString()}
                        >
                          {province.name}
                        </SelectItem>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Select
                      label="Quận/Huyện"
                      placeholder="Chọn quận/huyện"
                      name="district"
                      value={addressForm.district}
                      selectedKeys={
                        addressForm.district ? [addressForm.district] : []
                      }
                      onChange={(e) =>
                        handleAddressChange({
                          target: { name: "district", value: e.target.value },
                        })
                      }
                      variant="bordered"
                      isDisabled={!addressForm.province}
                      isInvalid={!!addressErrors.district}
                      errorMessage={addressErrors.district}
                    >
                      {districts.map((district) => (
                        <SelectItem
                          key={district.code.toString()}
                          value={district.code.toString()}
                        >
                          {district.name}
                        </SelectItem>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Select
                      label="Phường/Xã"
                      placeholder="Chọn phường/xã"
                      name="ward"
                      value={addressForm.ward}
                      selectedKeys={addressForm.ward ? [addressForm.ward] : []}
                      onChange={(e) =>
                        handleAddressChange({
                          target: { name: "ward", value: e.target.value },
                        })
                      }
                      variant="bordered"
                      isDisabled={!addressForm.district}
                      isInvalid={!!addressErrors.ward}
                      errorMessage={addressErrors.ward}
                    >
                      {wards.map((ward) => (
                        <SelectItem
                          key={ward.code.toString()}
                          value={ward.code.toString()}
                        >
                          {ward.name}
                        </SelectItem>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <Input
                    label="Địa chỉ cụ thể"
                    name="addrDsc"
                    value={addressForm.addrDsc}
                    onChange={handleAddressChange}
                    variant="bordered"
                    placeholder="Số nhà, tên đường..."
                    isInvalid={!!addressErrors.addrDsc}
                    errorMessage={addressErrors.addrDsc}
                    startContent={
                      <HomeIcon className="w-5 h-5 text-gray-400" />
                    }
                  />
                </div>
              </ModalBody>

              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Hủy
                </Button>
                <Button
                  className="bg-black text-white"
                  onPress={handleSaveAddress}
                  isLoading={addressLoading}
                >
                  {editingAddress ? "Cập nhật" : "Thêm địa chỉ"}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      <Modal
        isOpen={isDetailModalOpen}
        onOpenChange={onDetailModalOpenChange}
        backdrop="opaque"
        classNames={{
          backdrop:
            "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20",
        }}
        size="2xl"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Chi tiết địa chỉ
              </ModalHeader>
              <ModalBody>
                {viewingAddress && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Input
                          label="Họ tên"
                          value={viewingAddress.name}
                          variant="bordered"
                          isReadOnly
                          startContent={
                            <UserCircleIcon className="w-5 h-5 text-gray-400" />
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Input
                          label="Số điện thoại"
                          value={viewingAddress.phone}
                          variant="bordered"
                          isReadOnly
                          startContent={
                            <PhoneIcon className="w-5 h-5 text-gray-400" />
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mt-4">
                      <div className="space-y-2">
                        <Input
                          label="Tỉnh/Thành phố"
                          value={viewingAddress.province}
                          variant="bordered"
                          isReadOnly
                        />
                      </div>

                      <div className="space-y-2">
                        <Input
                          label="Quận/Huyện"
                          value={viewingAddress.district}
                          variant="bordered"
                          isReadOnly
                        />
                      </div>

                      <div className="space-y-2">
                        <Input
                          label="Phường/Xã"
                          value={viewingAddress.ward}
                          variant="bordered"
                          isReadOnly
                        />
                      </div>
                    </div>

                    <div className="space-y-2 mt-4">
                      <Input
                        label="Địa chỉ cụ thể"
                        value={viewingAddress.addrDsc}
                        variant="bordered"
                        isReadOnly
                        startContent={
                          <HomeIcon className="w-5 h-5 text-gray-400" />
                        }
                      />
                    </div>

                    <div className="mt-4">
                      <Checkbox
                        isSelected={viewingAddress.isDefault}
                        isDisabled
                      >
                        Địa chỉ mặc định
                      </Checkbox>
                    </div>
                  </>
                )}
              </ModalBody>
              <ModalFooter>
                <Button color="primary" variant="light" onPress={onClose}>
                  Đóng
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

export default AddressesTab;
