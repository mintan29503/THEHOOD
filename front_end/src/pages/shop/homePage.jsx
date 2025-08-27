import { useCart } from "@/context/CartContext";
import {
  MagnifyingGlassIcon,
  ShoppingBagIcon,
  TrashIcon,
  UserIcon,
  XMarkIcon,
  EnvelopeIcon,
  LockClosedIcon,
  UserCircleIcon,
  ArrowLeftStartOnRectangleIcon,
} from "@heroicons/react/24/outline";

import { Badge, Button, Input, Tabs, Tab, addToast } from "@heroui/react";
import { useEffect, useState } from "react";
import {
  Link,
  Outlet,
  useNavigate,
  useSearchParams,
  useLocation,
} from "react-router-dom";
import { HomeShop } from "./homeShop";
import axios from "@/utils/axios.customize";
import { useUser } from "@/context/UserContext";

// Tách components
import ProfileTab from "@/components/shop/ProfileTab";
import AddressesTab from "@/components/shop/AddressesTab";
import OrdersTab from "@/components/shop/OrdersTab";
import { cn } from "@/lib/utils";
import { SparklesIcon } from "@heroicons/react/24/solid";

const formatPrice = (price) => {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "₫";
};

export const HomePage = () => {
  const { cartState, removeFromCart, updateQuantity } = useCart();
  const navigate = useNavigate();
  const [btnLoading, setBtnLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPhone, setRegisterPhone] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
  const [activeTab, setActiveTab] = useState("login");
  const [loginError, setLoginError] = useState("");
  const [registerError, setRegisterError] = useState("");
  const { user, setUser, loading, login, logout } = useUser();
  // Thêm state theo dõi cuộn
  const [lastScrollY, setLastScrollY] = useState(0);
  const [showHeader, setShowHeader] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [searchParams] = useSearchParams();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === "/shop" && searchParams.get("search")) {
      setSearchInput(searchParams.get("search"));
    } else {
      setSearchInput("");
    }
  }, [location.pathname, searchParams]);

  const controlHeader = () => {
    const currentScrollY = window.scrollY;

    if (currentScrollY > lastScrollY && currentScrollY > 100) {
      setShowHeader(false);
    } else {
      setShowHeader(true);
    }

    setLastScrollY(currentScrollY);
  };

  useEffect(() => {
    window.addEventListener("scroll", controlHeader);
    return () => {
      window.removeEventListener("scroll", controlHeader);
    };
  }, [lastScrollY]);

  useEffect(() => {
    window.scrollTo(0, 0);

    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    return () => {
      if ("scrollRestoration" in history) {
        history.scrollRestoration = "auto";
      }
    };
  }, []);

  const handleSearch = (e) => {
    if (e.key === "Enter") {
      const searchValue = e.target.value.trim();
      if (searchValue) {
        navigate(`/shop?search=${encodeURIComponent(searchValue)}`);
      }
    }
  };

  const handleSearchChange = (e) => {
    setSearchInput(e.target.value);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");

    try {
      const result = await login(loginEmail, loginPassword);
      if (result.success) {
        setUser(result.data);

        addToast({
          title: "Đăng nhập thành công",
          description: "Chào mừng bạn quay trở lại!",
          color: "success",
          timeout: 2000,
        });

        document.getElementById("user-drawer").checked = false;
        setLoginEmail("");
        setLoginPassword("");
      } else {
        const errorMessage = result.data || "Đăng nhập thất bại";
        setLoginError(errorMessage);
        addToast({
          title: "Đăng nhập thất bại",
          description: errorMessage,
          color: "danger",
          timeout: 4000,
        });
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.msg || "Lỗi hệ thống, vui lòng thử lại sau";
      setLoginError(errorMessage);
      addToast({
        title: "Lỗi đăng nhập",
        description: errorMessage,
        color: "danger",
        timeout: 4000,
      });
    }
  };

  const handleRegister = async (e) => {
    setBtnLoading(true);
    e.preventDefault();
    setRegisterError("");

    if (
      !registerName ||
      !registerEmail ||
      !registerPassword ||
      !registerConfirmPassword
    ) {
      setRegisterError("Vui lòng điền đầy đủ thông tin");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(registerEmail)) {
      setRegisterError("Email không hợp lệ");
      return;
    }

    if (registerPassword.length < 6) {
      setRegisterError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }

    if (registerPassword !== registerConfirmPassword) {
      setRegisterError("Mật khẩu không khớp");
      return;
    }

    if (registerPhone) {
      const phoneRegex = /^(0|84)[0-9]{9}$/;
      if (!phoneRegex.test(registerPhone)) {
        setRegisterError("Số điện thoại không hợp lệ");
        return;
      }
    }

    try {
      const response = await axios.post("/api/users/register", {
        name: registerName,
        email: registerEmail,
        phone: registerPhone,
        password: registerPassword,
      });
      console.log("Registration successful:", response.data);

      addToast({
        title: "Đăng ký thành công",
        description:
          "Vui lòng kiểm tra email và xác thực tài khoản trong vòng 5 phút để hoàn tất đăng ký",
        color: "success",
        timeout: 6000,
      });

      setRegisterName("");
      setRegisterEmail("");
      setRegisterPhone("");
      setRegisterPassword("");
      setRegisterConfirmPassword("");
      setActiveTab("login");
    } catch (error) {
      console.error("Registration error:", error);
      const errorMsg = error.data?.msg || "Đăng ký thất bại";
      setRegisterError(errorMsg);
      addToast({
        title: "Đăng ký thất bại",
        description: errorMsg,
        color: "danger",
        timeout: 4000,
      });
    }
    setBtnLoading(false);
  };

  const handleGoogleLogin = () => {
    window.location.href = `${
      import.meta.env.VITE_URL_BACKEND
    }/api/auth/google`;
  };
  const resetSearch = () => {
    setSearchTerm("");
  };

  return (
    <div>
      <div className="w-full h-7 bg-black flex items-center justify-center">
        <span className="text-white text-center text-xs font-semibold">
          <SparklesIcon className="w-4 h-4 inline-block mr-2" />
          FREE SHIPPING FOR ALL ORDERS
          <SparklesIcon className="w-4 h-4 inline-block ml-2 rotate-180" />
        </span>
      </div>
      <header
        className={`flex items-center justify-between p-4 bg-gray-100 sticky top-0 z-40 transition-transform duration-300 ${
          showHeader ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <nav>
          <ul className="flex space-x-6 text-lg font-bold text-gray-900">
            <li>
              <Link to="/shop" className="hover:underline">
                SHOP
              </Link>
            </li>

            <li>
              <Link to="/about-us" className="hover:underline">
                ABOUT US
              </Link>
            </li>
          </ul>
        </nav>
        <div className="text-xl font-bold ml-28">
          <Link to={"/"} className="uppercase text-gray-900 text-2xl">
            <span className="uppercase text-gray-900 text-3xl">THEHOOD</span>
            <span className="block text-xs text-center">madeinvietnam</span>
          </Link>
        </div>

        <div className="flex items-center space-x-4 ">
          <div className="relative">
            <Input
              placeholder="Enter your search..."
              variant="flat"
              className="w-full border-gray-900 innerWrapper"
              radius="md"
              value={searchInput}
              onKeyPress={handleSearch}
              onChange={handleSearchChange}
              startContent={
                <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
              }
            />
          </div>

          <div className="flex space-x-3">
            <span className="cursor-pointer relative">
              <div className="drawer drawer-end">
                <input
                  id="user-drawer"
                  type="checkbox"
                  className="drawer-toggle"
                />
                <div className="drawer-content">
                  <label htmlFor="user-drawer" className="drawer-button">
                    {user ? (
                      <img
                        src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1741616375/bljy4ycoqbu0m5mcjywt.jpg"
                        className="w-7 rounded-full text-gray-900"
                        alt=""
                      />
                    ) : (
                      <UserIcon className="w-6 text-gray-900" />
                    )}
                  </label>
                </div>
                <div className="drawer-side z-20">
                  <label
                    htmlFor="user-drawer"
                    aria-label="close sidebar"
                    className="drawer-overlay"
                  ></label>

                  <div className="menu bg-white text-base-content min-h-full w-5/12 p-8 relative">
                    <label
                      htmlFor="user-drawer"
                      className="absolute top-4 right-4 cursor-pointer"
                    >
                      <XMarkIcon className="w-6 h-6 text-gray-900" />
                    </label>

                    {user ? (
                      <div className="w-full h-full flex flex-col">
                        <div className="flex items-center justify-between mb-6 border-b pb-4">
                          <div className="ml-4 flex items-center space-x-4">
                            <img
                              src="https://res.cloudinary.com/dfxxebo6t/image/upload/v1741616375/bljy4ycoqbu0m5mcjywt.jpg"
                              className="w-10 rounded-full text-gray-900"
                              alt=""
                            />
                            <div>
                              <h2 className="text-xl font-bold">{user.name}</h2>
                              <p className="text-gray-600">{user.email}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex-1 min-h-0 overflow-auto">
                          <Tabs className="w-full h-full">
                            <Tab
                              key="profile"
                              title="Thông tin của tôi"
                              className="h-full"
                            >
                              <ProfileTab user={user} setUser={setUser} />
                            </Tab>

                            <Tab key="addresses" title="Địa chỉ của tôi">
                              <AddressesTab user={user} setUser={setUser} />
                            </Tab>

                            <Tab key="orders" title="Đơn hàng của tôi">
                              <OrdersTab
                                user={user}
                                onCloseDrawer={() => {
                                  document.getElementById(
                                    "user-drawer"
                                  ).checked = false;
                                }}
                              />
                            </Tab>
                          </Tabs>
                        </div>

                        <div className="mt-4 pt-4 border-t sticky bottom-0 bg-white">
                          <Button
                            className="w-full bg-red-500 text-white py-3 rounded-none"
                            startContent={
                              <ArrowLeftStartOnRectangleIcon className="w-5 h-5" />
                            }
                            onClick={async () => {
                              try {
                                await logout();
                                addToast({
                                  title: "Đăng xuất thành công",
                                  description: "Hẹn gặp lại bạn",
                                  color: "success",
                                  timeout: 3000,
                                });
                                document.getElementById(
                                  "user-drawer"
                                ).checked = false;
                              } catch (error) {
                                addToast({
                                  title: "Lỗi đăng xuất",
                                  description: "Vui lòng thử lại sau",
                                  color: "danger",
                                  timeout: 4000,
                                });
                              }
                            }}
                          >
                            Đăng xuất
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Tabs
                        selectedKey={activeTab}
                        onSelectionChange={setActiveTab}
                        className="w-full"
                      >
                        <Tab key="login" title="Đăng nhập">
                          <div className="py-6">
                            <h2 className="text-3xl font-bold text-center mb-6">
                              Đăng nhập
                            </h2>
                            <form onSubmit={handleLogin}>
                              {loginError && (
                                <div className="text-red-500 mb-4 text-center">
                                  {loginError}
                                </div>
                              )}
                              <div className="mb-4">
                                <Input
                                  type="email"
                                  size="lg"
                                  placeholder="Email của bạn"
                                  value={loginEmail}
                                  onChange={(e) =>
                                    setLoginEmail(e.target.value)
                                  }
                                  required
                                  variant="bordered"
                                  startContent={
                                    <EnvelopeIcon className="w-5 h-5 text-gray-400" />
                                  }
                                />
                              </div>
                              <div className="mb-6">
                                <Input
                                  size="lg"
                                  type="password"
                                  placeholder="Mật khẩu"
                                  value={loginPassword}
                                  onChange={(e) =>
                                    setLoginPassword(e.target.value)
                                  }
                                  required
                                  variant="bordered"
                                  startContent={
                                    <LockClosedIcon className="w-5 h-5 text-gray-400" />
                                  }
                                />
                              </div>
                              <Button
                                size="lg"
                                type="submit"
                                className="w-full bg-black text-white py-3 rounded-none"
                              >
                                Đăng nhập
                              </Button>
                              <Button
                                onPress={handleGoogleLogin}
                                className="w-full rounded-none border-1 flex items-center justify-center gap-2 bg-white  border-gray-900 py-2 px-4 mt-4 hover:bg-gray-50"
                              >
                                <svg width="20" height="20" viewBox="0 0 24 24">
                                  <path
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    fill="#4285F4"
                                  />
                                  <path
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    fill="#34A853"
                                  />
                                  <path
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                    fill="#FBBC05"
                                  />
                                  <path
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    fill="#EA4335"
                                  />
                                </svg>
                                Đăng nhập với Google
                              </Button>
                              <div className="mt-4 text-center">
                                <Link
                                  to="/forgot-password"
                                  className="text-gray-600 hover:underline"
                                  onClick={() => {
                                    document.getElementById(
                                      "user-drawer"
                                    ).checked = false;
                                  }}
                                >
                                  Quên mật khẩu?
                                </Link>
                              </div>
                              <div className="mt-8 text-center">
                                <p className="text-gray-600">
                                  Chưa có tài khoản?{" "}
                                  <button
                                    type="button"
                                    className="text-black font-semibold hover:underline"
                                    onClick={() => setActiveTab("register")}
                                  >
                                    Đăng ký ngay
                                  </button>
                                </p>
                              </div>
                            </form>
                          </div>
                        </Tab>
                        <Tab key="register" title="Đăng ký">
                          <div className="py-6">
                            <h2 className="text-3xl font-bold text-center mb-6">
                              Tạo tài khoản
                            </h2>
                            <form onSubmit={handleRegister}>
                              {registerError && (
                                <div className="text-red-500 mb-4 text-center">
                                  {registerError}
                                </div>
                              )}
                              <div className="mb-4">
                                <Input
                                  size="lg"
                                  type="text"
                                  placeholder="Họ tên"
                                  autocomplete="new-password"
                                  value={registerName}
                                  onChange={(e) =>
                                    setRegisterName(e.target.value)
                                  }
                                  required
                                  variant="bordered"
                                  startContent={
                                    <UserCircleIcon className="w-5 h-5 text-gray-400" />
                                  }
                                />
                              </div>
                              <div className="mb-4">
                                <Input
                                  size="lg"
                                  type="email"
                                  autocomplete=""
                                  placeholder="Email của bạn"
                                  value={registerEmail}
                                  onChange={(e) =>
                                    setRegisterEmail(e.target.value)
                                  }
                                  required
                                  variant="bordered"
                                  startContent={
                                    <EnvelopeIcon className="w-5 h-5 text-gray-400" />
                                  }
                                />
                              </div>

                              <div className="mb-4">
                                <Input
                                  size="lg"
                                  type="password"
                                  placeholder="Mật khẩu"
                                  autocomplete="new-email"
                                  value={registerPassword}
                                  onChange={(e) =>
                                    setRegisterPassword(e.target.value)
                                  }
                                  required
                                  variant="bordered"
                                  startContent={
                                    <LockClosedIcon className="w-5 h-5 text-gray-400" />
                                  }
                                />
                              </div>
                              <div className="mb-6">
                                <Input
                                  size="lg"
                                  type="password"
                                  placeholder="Xác nhận mật khẩu"
                                  value={registerConfirmPassword}
                                  onChange={(e) =>
                                    setRegisterConfirmPassword(e.target.value)
                                  }
                                  required
                                  variant="bordered"
                                  startContent={
                                    <LockClosedIcon className="w-5 h-5 text-gray-400" />
                                  }
                                />
                              </div>
                              <Button
                                size="lg"
                                type="submit"
                                className="w-full bg-black text-white py-3 rounded-none"
                                isLoading={btnLoading}
                              >
                                {!btnLoading && "Đăng ký"}
                              </Button>
                              <div className="mt-8 text-center">
                                <p className="text-gray-600">
                                  Đã có tài khoản?{" "}
                                  <button
                                    type="button"
                                    className="text-black font-semibold hover:underline"
                                    onClick={() => setActiveTab("login")}
                                  >
                                    Đăng nhập
                                  </button>
                                </p>
                              </div>
                            </form>
                          </div>
                        </Tab>
                      </Tabs>
                    )}
                  </div>
                </div>
              </div>
            </span>

            <span className="cursor-pointer relative">
              <div className="drawer drawer-end">
                <input
                  id="my-drawer-4"
                  type="checkbox"
                  className="drawer-toggle"
                />
                <div className="drawer-content">
                  <label htmlFor="my-drawer-4" className="drawer-button">
                    <Badge
                      color="primary"
                      className="rounded-full z-10"
                      content={cartState.totalQuantity}
                      size="sm"
                    >
                      <ShoppingBagIcon className="w-6 text-gray-900" />
                    </Badge>
                  </label>
                </div>
                <div className="drawer-side z-20">
                  <label
                    htmlFor="my-drawer-4"
                    aria-label="close sidebar"
                    className="drawer-overlay"
                  ></label>

                  <ul className="menu bg-white text-base-content min-h-full w-5/12 p-4 relative">
                    <h2 className="text-3xl font-bold text-center">CART</h2>
                    <label
                      htmlFor="my-drawer-4"
                      className="absolute top-4 right-4 cursor-pointer"
                    >
                      <XMarkIcon className="w-6 h-6 text-gray-900" />
                    </label>
                    {cartState.items && cartState.items.length > 0 ? (
                      <table className="table w-full text-gray-900">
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
                                  >
                                    +
                                  </button>
                                </div>
                              </td>
                              <td className="text-sm">
                                {formatPrice(item.price * item.quantity)}
                              </td>
                              <td className="text-center">
                                <button
                                  onClick={() =>
                                    removeFromCart(
                                      item.productId,
                                      item.variationId
                                    )
                                  }
                                  className="ml-4"
                                >
                                  <TrashIcon className="w-6 h-6 text-gray-900" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <li>
                        <span className="text-lg">Giỏ hàng trống</span>
                      </li>
                    )}

                    {cartState.items && cartState.items.length > 0 && (
                      <div className="font-bold">
                        <span>Tổng: {formatPrice(cartState.totalPrice)}</span>
                      </div>
                    )}
                    {cartState.items && cartState.items.length > 0 && (
                      <Link to="/checkout">
                        <Button className="mt-5 w-full bg-black text-white py-3 rounded-none">
                          MUA NGAY
                        </Button>
                      </Link>
                    )}
                  </ul>
                </div>
              </div>
            </span>
          </div>
        </div>
      </header>

      <Outlet />

      <footer className="w-full text-sm text-gray-700 bg-gray-100">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center px-24 pt-4 pb-2">
          <div className="text-xl font-bold">
            <span className="uppercase text-gray-900 text-2xl">THEHOOD</span>
            <span className="block text-xs text-center">madeinvietnam</span>
          </div>

          {/* Kết nối mạng xã hội (giữa) */}
          <div className="flex space-x-4 items-center text-[1rem] font-semibold text-gray-900">
            <a href="#" className="hover:underline">
              Instagram
            </a>
            <a href="#" className="hover:underline">
              LinkedIn
            </a>
            <a href="#" className="hover:underline">
              Twitter
            </a>
            <a href="#" className="hover:underline">
              Facebook
            </a>
            <a href="#" className="hover:underline">
              YouTube
            </a>
            <a href="#" className="hover:underline">
              TikTok
            </a>
            <a href="#" className="hover:underline">
              Pinterest
            </a>
          </div>
        </div>
        <p className="text-center bg-gray-50 text-gray-600 text-sm mb-2">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam ac
          diam vel justo malesuada tristique.
        </p>
      </footer>
    </div>
  );
};
