import { useState, useEffect } from "react";
import {
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  EyeIcon,
  EyeSlashIcon,
  LockClosedIcon,
  // Thêm các icon mới
  CheckBadgeIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import {
  Button,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Input,
  addToast,
  Tabs,
  Tab,
  Spinner,
} from "@heroui/react";
import axios from "@/utils/axios.customize";

const ProfileTab = ({ user, setUser }) => {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [activeModalTab, setActiveModalTab] = useState("info");
  const [isResendingEmail, setIsResendingEmail] = useState(false);

  const [infoForm, setInfoForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [infoError, setInfoError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState({
    info: false,
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    if (user) {
      setInfoForm({
        name: user.name || "",
        email: user.email || "",
        password: "",
      });
    }
  }, [user]);

  const togglePasswordVisibility = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleInfoChange = (e) => {
    const { name, value } = e.target;
    setInfoForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setInfoError("");
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({
      ...prev,
      [name]: value,
    }));
    setPasswordError("");
  };

  const validateInfoForm = () => {
    setInfoError("");

    // Validate name
    if (!infoForm.name.trim()) {
      setInfoError("Họ tên không được để trống");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(infoForm.email)) {
      setInfoError("Email không hợp lệ");
      return false;
    }

    if (!infoForm.password) {
      setInfoError("Vui lòng nhập mật khẩu để xác thực");
      return false;
    }

    return true;
  };

  const validatePasswordForm = () => {
    setPasswordError("");

    if (!passwordForm.currentPassword) {
      setPasswordError("Vui lòng nhập mật khẩu hiện tại");
      return false;
    }

    if (!passwordForm.newPassword) {
      setPasswordError("Vui lòng nhập mật khẩu mới");
      return false;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("Mật khẩu mới phải có ít nhất 6 ký tự");
      return false;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Xác nhận mật khẩu không khớp");
      return false;
    }

    return true;
  };

  const handleUpdateInfo = async () => {
    if (!validateInfoForm()) return;

    try {
      setIsLoading(true);

      const updateData = {
        name: infoForm.name,
        email: infoForm.email,
        password: infoForm.password,
      };

      const response = await axios.put("/api/users/profile/update", updateData);
      console.log("Response data:", response);
      if (response.data && response.status === 200) {
        console.log("Updated data:", response.data);
        setUser(response.data);

        addToast({
          title: "Thành công",
          description: "Thông tin đã được cập nhật",
          color: "success",
          timeout: 3000,
        });

        onOpenChange(false);

        setInfoForm((prev) => ({
          ...prev,
          password: "",
        }));
      }
    } catch (error) {
      console.error("Update error:", error);

      setInfoError(
        error.response?.data?.msg || "Có lỗi xảy ra, vui lòng thử lại"
      );

      addToast({
        title: "Lỗi",
        description:
          error.response?.data?.msg || "Không thể cập nhật thông tin",
        color: "danger",
        timeout: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!validatePasswordForm()) return;

    try {
      setIsLoading(true);

      const updateData = {
        email: user.email,
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      };

      console.log("Update data:", updateData);

      const response = await axios.put(
        "/api/users/profile/change-password",
        updateData
      );

      if (response.data && response.status === 200) {
        addToast({
          title: "Thành công",
          description: "Mật khẩu đã được cập nhật",
          color: "success",
          timeout: 3000,
        });

        onOpenChange(false);

        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (error) {
      console.error("Password change error:", error);

      setPasswordError(
        error.response?.data?.msg || "Có lỗi xảy ra, vui lòng thử lại"
      );

      addToast({
        title: "Lỗi",
        description: error.response?.data?.msg || "Không thể cập nhật mật khẩu",
        color: "danger",
        timeout: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseModal = () => {
    setInfoError("");
    setPasswordError("");
    setInfoForm((prev) => ({
      ...prev,
      password: "",
    }));
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setActiveModalTab("info");
  };

  const handleResendVerificationEmail = async () => {
    try {
      setIsResendingEmail(true);

      const response = await axios.post("/api/users/resend-verification");

      addToast({
        title: "Đã gửi email",
        description:
          "Email xác thực đã được gửi lại. Vui lòng kiểm tra hộp thư của bạn.",
        color: "success",
        timeout: 5000,
      });
    } catch (error) {
      console.error("Lỗi khi gửi lại email xác thực:", error);

      addToast({
        title: "Lỗi",
        description:
          error.response?.data?.msg ||
          "Không thể gửi email xác thực. Vui lòng thử lại sau.",
        color: "danger",
        timeout: 4000,
      });
    } finally {
      setIsResendingEmail(false);
    }
  };

  return (
    <>
      <div className="py-4">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-medium text-lg mb-4">Thông tin cá nhân</h3>
          <div className="space-y-3">
            <div className="flex items-center">
              <UserCircleIcon className="w-5 h-5 mr-2 text-gray-500" />
              <span className="font-medium mr-2">Họ tên:</span>
              {user.name}
            </div>
            <div className="flex items-center">
              <EnvelopeIcon className="w-5 h-5 mr-2 text-gray-500" />
              <span className="font-medium mr-2">Email:</span>
              {user.email}
            </div>

            {user.status === "Warning" && (
              <div className="flex items-center text-yellow-600">
                <ExclamationCircleIcon className="w-5 h-5 mr-1" />
                <span className="font-medium">
                  Tài khoản đang bị cảnh cáo vì không nhận hàng nhiều lần
                </span>
              </div>
            )}

            {user.verificationStatus !== "verified" && (
              <div className="flex items-center text-yellow-600">
                <ExclamationCircleIcon className="w-5 h-5 mr-1" />
                <span className="font-medium">Email chưa được xác thực</span>
              </div>
            )}

            <div className="flex items-center">
              <PhoneIcon className="w-5 h-5 mr-2 text-gray-500" />
              <span className="font-medium mr-2">Số điện thoại:</span>
              {user.phone || "Chưa cập nhật"}
            </div>
          </div>

          <div className="mt-6">
            <Button
              className="w-full bg-black text-white py-3 rounded-none"
              onClick={onOpen}
            >
              Cập nhật thông tin
            </Button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open) handleCloseModal();
          onOpenChange(open);
        }}
        backdrop="opaque"
        classNames={{
          backdrop:
            "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20",
        }}
        size="md"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Cập nhật tài khoản
              </ModalHeader>
              <ModalBody>
                <Tabs
                  selectedKey={activeModalTab}
                  onSelectionChange={setActiveModalTab}
                >
                  <Tab key="info" title="Thông tin cá nhân">
                    <div className="py-4">
                      {infoError && (
                        <div className="text-red-500 mb-4 text-center">
                          {infoError}
                        </div>
                      )}
                      <div className="space-y-4">
                        <Input
                          label="Họ và tên"
                          name="name"
                          value={infoForm.name}
                          onChange={handleInfoChange}
                          variant="bordered"
                          isRequired
                          startContent={
                            <UserCircleIcon className="w-5 h-5 text-gray-400" />
                          }
                        />

                        <Input
                          disabled
                          label="Email"
                          name="email"
                          value={infoForm.email}
                          onChange={handleInfoChange}
                          variant="bordered"
                          type="email"
                          isRequired
                          startContent={
                            <EnvelopeIcon className="w-5 h-5 text-gray-400" />
                          }
                        />

                        <Input
                          label="Nhập mật khẩu để xác thực"
                          name="password"
                          value={infoForm.password}
                          onChange={handleInfoChange}
                          type={showPassword.info ? "text" : "password"}
                          variant="bordered"
                          isRequired
                          autocomplete="new-password"
                          startContent={
                            <LockClosedIcon className="w-5 h-5 text-gray-400" />
                          }
                          endContent={
                            <div
                              className="cursor-pointer"
                              onClick={() => togglePasswordVisibility("info")}
                            >
                              {showPassword.info ? (
                                <EyeSlashIcon className="w-5 h-5 text-gray-400" />
                              ) : (
                                <EyeIcon className="w-5 h-5 text-gray-400" />
                              )}
                            </div>
                          }
                        />

                        <div className="flex justify-end mt-4">
                          <Button
                            className="bg-black text-white"
                            onPress={handleUpdateInfo}
                            isLoading={isLoading}
                          >
                            Lưu thay đổi
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Tab>

                  <Tab key="password" title="Đổi mật khẩu">
                    <div className="py-4">
                      {passwordError && (
                        <div className="text-red-500 mb-4 text-center">
                          {passwordError}
                        </div>
                      )}
                      <div className="space-y-4">
                        <Input
                          label="Mật khẩu hiện tại"
                          name="currentPassword"
                          value={passwordForm.currentPassword}
                          onChange={handlePasswordChange}
                          type={showPassword.current ? "text" : "password"}
                          variant="bordered"
                          isRequired
                          autocomplete="new-password"
                          startContent={
                            <LockClosedIcon className="w-5 h-5 text-gray-400" />
                          }
                          endContent={
                            <div
                              className="cursor-pointer"
                              onClick={() =>
                                togglePasswordVisibility("current")
                              }
                            >
                              {showPassword.current ? (
                                <EyeSlashIcon className="w-5 h-5 text-gray-400" />
                              ) : (
                                <EyeIcon className="w-5 h-5 text-gray-400" />
                              )}
                            </div>
                          }
                        />

                        <Input
                          label="Mật khẩu mới"
                          name="newPassword"
                          autocomplete="new-password"
                          value={passwordForm.newPassword}
                          onChange={handlePasswordChange}
                          type={showPassword.new ? "text" : "password"}
                          variant="bordered"
                          isRequired
                          startContent={
                            <LockClosedIcon className="w-5 h-5 text-gray-400" />
                          }
                          endContent={
                            <div
                              className="cursor-pointer"
                              onClick={() => togglePasswordVisibility("new")}
                            >
                              {showPassword.new ? (
                                <EyeSlashIcon className="w-5 h-5 text-gray-400" />
                              ) : (
                                <EyeIcon className="w-5 h-5 text-gray-400" />
                              )}
                            </div>
                          }
                        />

                        <Input
                          label="Xác nhận mật khẩu mới"
                          name="confirmPassword"
                          autocomplete="new-password"
                          value={passwordForm.confirmPassword}
                          onChange={handlePasswordChange}
                          type={showPassword.confirm ? "text" : "password"}
                          variant="bordered"
                          isRequired
                          startContent={
                            <LockClosedIcon className="w-5 h-5 text-gray-400" />
                          }
                          endContent={
                            <div
                              className="cursor-pointer"
                              onClick={() =>
                                togglePasswordVisibility("confirm")
                              }
                            >
                              {showPassword.confirm ? (
                                <EyeSlashIcon className="w-5 h-5 text-gray-400" />
                              ) : (
                                <EyeIcon className="w-5 h-5 text-gray-400" />
                              )}
                            </div>
                          }
                        />

                        <div className="flex justify-end mt-4">
                          <Button
                            className="bg-black text-white"
                            onPress={handleChangePassword}
                            isLoading={isLoading}
                          >
                            Đổi mật khẩu
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Tab>
                </Tabs>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
};

export default ProfileTab;
