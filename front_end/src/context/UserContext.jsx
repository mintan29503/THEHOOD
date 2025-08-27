import axios from "@/utils/axios.customize";
import { createContext, useContext, useEffect, useState } from "react";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get("/api/users/profile", {
          withCredentials: true,
        });
        setUser(response.data);
        console.log("Người dùng đã đăng nhập", user);
      } catch (error) {
        console.error("Người dùng chưa đăng nhập", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post(
        "/api/users/login",
        { email, password },
        { withCredentials: true }
      );

      const userResponse = await axios.get("/api/users/profile", {
        withCredentials: true,
      });

      setUser(userResponse.data);

      return {
        success: true,
        data: userResponse.data,
        isEmailVerified: userResponse.data.verificationStatus === "verified",
      };
    } catch (error) {
      console.error("Đăng nhập thất bại Context", error);
      return {
        success: false,
        data: error.data?.msg || { msg: "Không thể kết nối đến máy chủ" },
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post("/api/users/register", userData);
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Đăng ký thất bại", error);
      return {
        success: false,
        message: error.data?.msg || "Không thể kết nối đến máy chủ",
      };
    }
  };

  const logout = async () => {
    try {
      await axios.post("/api/users/logout", {}, { withCredentials: true });
      setUser(null);
      return { success: true };
    } catch (error) {
      console.error("Đăng xuất thất bại", error);
      return {
        success: false,
        message: error.data?.msg || "Không thể kết nối đến máy chủ",
      };
    }
  };

  const resendVerificationEmail = async () => {
    try {
      const response = await axios.post(
        "/api/users/resend-verification",
        {},
        {
          withCredentials: true,
        }
      );
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error("Gửi lại email thất bại", error);
      return {
        success: false,
        message: error.data?.msg || "Không thể gửi lại email xác thực",
      };
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        register,
        setUser,
        resendVerificationEmail,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
