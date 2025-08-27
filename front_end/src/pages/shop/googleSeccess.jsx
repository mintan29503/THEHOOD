import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { checkAuth } from "../../features/auth/authSlice";

const GoogleAuthSuccess = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const verifyLogin = async () => {
      try {
        await dispatch(checkAuth()).unwrap();
        navigate("/");
      } catch (error) {
        console.error("Authentication failed:", error);
        navigate("/login?error=authentication_failed");
      }
    };

    verifyLogin();
  }, [dispatch, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="w-16 h-16 border-4 border-t-blue-500 border-gray-200 rounded-full animate-spin"></div>
      <p className="mt-4 text-lg">Đang xác thực đăng nhập...</p>
    </div>
  );
};

export default GoogleAuthSuccess;
