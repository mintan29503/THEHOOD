import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
} from "@heroicons/react/24/outline";
import { Button, Input, Spinner, addToast } from "@heroui/react";
import axios from "@/utils/axios.customize";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [isValidToken, setIsValidToken] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState({
    password: false,
    confirm: false,
  });
  const location = useLocation();
  const navigate = useNavigate();

  const query = new URLSearchParams(location.search);
  const token = query.get("token");

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setIsValidToken(false);
        setIsValidating(false);
        setError("Token không hợp lệ");
        return;
      }

      try {
        const response = await axios.get(
          `/api/users/verify-reset-token?token=${token}`
        );
        setIsValidToken(response.data.valid);
      } catch (error) {
        setError(
          error.response?.data?.msg || "Token không hợp lệ hoặc đã hết hạn"
        );
        setIsValidToken(false);
      } finally {
        setIsValidating(false);
      }
    };

    verifyToken();
  }, [token]);

  const togglePasswordVisibility = (field) => {
    setShowPassword({
      ...showPassword,
      [field]: !showPassword[field],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      await axios.post("/api/users/reset-password", {
        token,
        newPassword: password,
      });

      addToast({
        title: "Thành công",
        description: "Mật khẩu đã được đặt lại thành công",
        color: "success",
        timeout: 4000,
      });

      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error) {
      console.error("Reset password error:", error);
      setError(error.response?.data?.msg || "Có lỗi xảy ra, vui lòng thử lại");

      addToast({
        title: "Lỗi",
        description:
          error.response?.data?.msg || "Có lỗi xảy ra, vui lòng thử lại",
        color: "danger",
        timeout: 4000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isValidating) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
        <p className="ml-2">Đang xác thực...</p>
      </div>
    );
  }

  if (!isValidToken && !isValidating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-lg shadow-md">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h2 className="mt-6 text-center text-2xl font-bold text-gray-900">
              Link đặt lại mật khẩu không hợp lệ
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              {error || "Link đã hết hạn hoặc không hợp lệ"}
            </p>
            <div className="mt-6">
              <Button
                className="w-full bg-black text-white py-3 rounded-none"
                onPress={() => navigate("/forgot-password")}
              >
                Yêu cầu link mới
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-lg shadow-md">
        <div className="text-center">
          <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
            Đặt lại mật khẩu
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Tạo mật khẩu mới cho tài khoản của bạn
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="text-red-500 text-center text-sm">{error}</div>
          )}
          <div>
            <Input
              type={showPassword.password ? "text" : "password"}
              label="Mật khẩu mới"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autocomplete="new-password"
              variant="bordered"
              startContent={
                <LockClosedIcon className="w-5 h-5 text-gray-400" />
              }
              endContent={
                <div
                  className="cursor-pointer"
                  onClick={() => togglePasswordVisibility("password")}
                >
                  {showPassword.password ? (
                    <EyeSlashIcon className="w-5 h-5 text-gray-400" />
                  ) : (
                    <EyeIcon className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              }
            />
          </div>
          <div>
            <Input
              type={showPassword.confirm ? "text" : "password"}
              label="Xác nhận mật khẩu mới"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autocomplete="new-password"
              variant="bordered"
              startContent={
                <LockClosedIcon className="w-5 h-5 text-gray-400" />
              }
              endContent={
                <div
                  className="cursor-pointer"
                  onClick={() => togglePasswordVisibility("confirm")}
                >
                  {showPassword.confirm ? (
                    <EyeSlashIcon className="w-5 h-5 text-gray-400" />
                  ) : (
                    <EyeIcon className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              }
            />
          </div>
          <div>
            <Button
              className="w-full bg-black text-white py-3 rounded-none"
              type="submit"
              isLoading={isSubmitting}
            >
              Đặt lại mật khẩu
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
