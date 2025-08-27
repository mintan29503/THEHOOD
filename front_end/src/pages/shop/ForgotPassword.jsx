import { useState } from "react";
import { EnvelopeIcon } from "@heroicons/react/24/outline";
import { Button, Input, addToast } from "@heroui/react";
import axios from "@/utils/axios.customize";
import { Link } from "react-router-dom";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Email không hợp lệ");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      await axios.post("/api/users/forgot-password", { email });

      setIsSubmitted(true);
      addToast({
        title: "Thành công",
        description:
          "Nếu email tồn tại trong hệ thống, một hướng dẫn đặt lại mật khẩu sẽ được gửi đến địa chỉ email đó.",
        color: "success",
        timeout: 5000,
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      setError("Có lỗi xảy ra, vui lòng thử lại sau");

      addToast({
        title: "Lỗi",
        description: "Có lỗi xảy ra, vui lòng thử lại sau",
        color: "danger",
        timeout: 4000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-lg shadow-md">
        {!isSubmitted ? (
          <>
            <div className="text-center">
              <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
                Quên mật khẩu
              </h2>
              <p className="mt-2 text-center text-sm text-gray-600">
                Nhập email của bạn để nhận liên kết đặt lại mật khẩu
              </p>
            </div>
            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              {error && (
                <div className="text-red-500 text-center text-sm">{error}</div>
              )}
              <div>
                <Input
                  type="email"
                  label="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  variant="bordered"
                  startContent={
                    <EnvelopeIcon className="w-5 h-5 text-gray-400" />
                  }
                />
              </div>
              <div>
                <Button
                  className="w-full bg-black text-white py-3 rounded-none"
                  type="submit"
                  isLoading={isSubmitting}
                >
                  Gửi liên kết đặt lại mật khẩu
                </Button>
              </div>
              <div className="text-center">
                <Link
                  to="/"
                  className="text-sm text-gray-600 hover:text-gray-900"
                >
                  Quay lại đăng nhập
                </Link>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <h2 className="mt-6 text-center text-2xl font-bold text-gray-900">
              Kiểm tra email của bạn
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Nếu địa chỉ <strong>{email}</strong> tồn tại trong hệ thống, bạn
              sẽ nhận được email với hướng dẫn đặt lại mật khẩu.
            </p>
            <div className="mt-6">
              <Link to="/">
                <Button className="w-full bg-black text-white py-3 rounded-none">
                  Quay lại đăng nhập
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
