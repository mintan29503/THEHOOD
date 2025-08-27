import { Button, Form, Input } from "@heroui/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EyeFilledIcon } from "../shop/loginShop";
import axios from "../../utils/axios.customize";
import Cookies from "js-cookie";
import { useDispatch, useSelector } from "react-redux";
import { checkAuth } from "@/features/auth/authSlice";
export const EyeSlashFilledIcon = (props) => {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height="1em"
      role="presentation"
      viewBox="0 0 24 24"
      width="1em"
      {...props}
    >
      <path
        d="M21.2714 9.17834C20.9814 8.71834 20.6714 8.28834 20.3514 7.88834C19.9814 7.41834 19.2814 7.37834 18.8614 7.79834L15.8614 10.7983C16.0814 11.4583 16.1214 12.2183 15.9214 13.0083C15.5714 14.4183 14.4314 15.5583 13.0214 15.9083C12.2314 16.1083 11.4714 16.0683 10.8114 15.8483C10.8114 15.8483 9.38141 17.2783 8.35141 18.3083C7.85141 18.8083 8.01141 19.6883 8.68141 19.9483C9.75141 20.3583 10.8614 20.5683 12.0014 20.5683C13.7814 20.5683 15.5114 20.0483 17.0914 19.0783C18.7014 18.0783 20.1514 16.6083 21.3214 14.7383C22.2714 13.2283 22.2214 10.6883 21.2714 9.17834Z"
        fill="currentColor"
      />
      <path
        d="M14.0206 9.98062L9.98062 14.0206C9.47062 13.5006 9.14062 12.7806 9.14062 12.0006C9.14062 10.4306 10.4206 9.14062 12.0006 9.14062C12.7806 9.14062 13.5006 9.47062 14.0206 9.98062Z"
        fill="currentColor"
      />
      <path
        d="M18.25 5.74969L14.86 9.13969C14.13 8.39969 13.12 7.95969 12 7.95969C9.76 7.95969 7.96 9.76969 7.96 11.9997C7.96 13.1197 8.41 14.1297 9.14 14.8597L5.76 18.2497H5.75C4.64 17.3497 3.62 16.1997 2.75 14.8397C1.75 13.2697 1.75 10.7197 2.75 9.14969C3.91 7.32969 5.33 5.89969 6.91 4.91969C8.49 3.95969 10.22 3.42969 12 3.42969C14.23 3.42969 16.39 4.24969 18.25 5.74969Z"
        fill="currentColor"
      />
      <path
        d="M14.8581 11.9981C14.8581 13.5681 13.5781 14.8581 11.9981 14.8581C11.9381 14.8581 11.8881 14.8581 11.8281 14.8381L14.8381 11.8281C14.8581 11.8881 14.8581 11.9381 14.8581 11.9981Z"
        fill="currentColor"
      />
      <path
        d="M21.7689 2.22891C21.4689 1.92891 20.9789 1.92891 20.6789 2.22891L2.22891 20.6889C1.92891 20.9889 1.92891 21.4789 2.22891 21.7789C2.37891 21.9189 2.56891 21.9989 2.76891 21.9989C2.96891 21.9989 3.15891 21.9189 3.30891 21.7689L21.7689 3.30891C22.0789 3.00891 22.0789 2.52891 21.7689 2.22891Z"
        fill="currentColor"
      />
    </svg>
  );
};

export const LoginAdmin = () => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);
  const toggleVisibility = () => setIsVisible(!isVisible);
  const [notify, setNotify] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const { user, loading: reduxLoading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  console.log(user);

  if (reduxLoading) return <p>Đang tải...</p>;

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setNotify("");

    const data = Object.fromEntries(new FormData(e.currentTarget));
    console.log("Login data:", data);

    try {
      const response = await axios.post("/api/users/login", data, {
        withCredentials: true,
      });

      console.log("Login response:", response.data);

      if (response.data && response.data.message === "Đăng nhập thành công!") {
        if (response.data) {
          console.log("User:", response.data);
        }

        dispatch(checkAuth())
          .then(() => {
            navigate("/admin");
          })
          .catch((error) => {
            console.error("Error checking auth after login:", error);
            setNotify("Lỗi xác thực sau khi đăng nhập");
            setLoading(false);
          });
      } else {
        setNotify("Invalid response from server");
        setLoading(false);
      }
    } catch (error) {
      console.error("Login error:", error);
      setNotify(
        error.response?.data?.msg ||
          error.response?.data?.message ||
          error.message ||
          "Login failed"
      );
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="w-full max-w-md p-6 bg-white shadow-2xl rounded-xl">
        <h2 className="text-3xl font-bold mb-4">Admin Login</h2>

        <Form className="w-full space-y-6" onSubmit={onSubmit}>
          <Input
            isRequired
            name="email"
            type="email"
            placeholder="Enter your email"
            size="lg"
            variant="bordered"
          />
          <Input
            name="password"
            type={isVisible ? "text" : "password"}
            placeholder="Enter your password"
            size="lg"
            variant="bordered"
            isRequired
            endContent={
              <button
                aria-label="toggle password visibility"
                className="focus:outline-none"
                type="button"
                onClick={toggleVisibility}
              >
                {isVisible ? (
                  <EyeSlashFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                ) : (
                  <EyeFilledIcon className="text-2xl text-default-400 pointer-events-none" />
                )}
              </button>
            }
          />
          <Button color="primary" type="submit" isDisabled={loading}>
            {loading ? "Loading..." : "Login"}
          </Button>

          {notify && <div className="text-red-600 text-sm">{notify}</div>}
        </Form>
      </div>
    </div>
  );
};
