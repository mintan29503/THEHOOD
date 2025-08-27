import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "@/utils/axios.customize";
import { Button, Spinner } from "@heroui/react";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState("verifying");
  const [errorMessage, setErrorMessage] = useState("");
  const [isExpired, setIsExpired] = useState(false);
  const queryParams = new URLSearchParams(location.search);
  const token = queryParams.get("token");

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus("error");
        setErrorMessage("Token xác thực không hợp lệ");
        return;
      }

      try {
        const response = await axios.get(
          `/api/users/verify-email?token=${token}`
        );
        setStatus("success");
      } catch (error) {
        setStatus("error");
        const errorMsg = error.response?.data?.msg || "Xác thực email thất bại";
        setErrorMessage(errorMsg);

        if (errorMsg.includes("hết hạn")) {
          setIsExpired(true);
        }
      }
    };

    verifyEmail();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-lg shadow-md">
        {status === "verifying" && (
          <div className="text-center">
            <Spinner className="h-12 w-12 mx-auto" />
            <h2 className="mt-6 text-center text-2xl font-bold text-gray-900">
              Đang xác thực email...
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Vui lòng đợi trong giây lát
            </p>
          </div>
        )}

        {status === "success" && (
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
              Xác thực email thành công!
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Cảm ơn bạn đã xác thực email. Bây giờ bạn đã có thể sử dụng đầy đủ
              tính năng của tài khoản.
            </p>
            <div className="mt-5">
              <Button
                className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black"
                onClick={() => navigate("/")}
              >
                Đăng nhập ngay
              </Button>
            </div>
          </div>
        )}

        {status === "error" && (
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
              Xác thực email thất bại
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              {errorMessage}
            </p>
            <div className="mt-5">
              {isExpired ? (
                <Button
                  className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black"
                  onClick={() => navigate("/register")}
                >
                  Đăng ký lại
                </Button>
              ) : (
                <Button
                  className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black"
                  onClick={() => navigate("/")}
                >
                  Quay lại đăng nhập
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
