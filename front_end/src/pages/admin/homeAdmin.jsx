import { useEffect, useState } from "react";
import { SidebarItem } from "@/components/admin/sidebarItem";
import {
  ChartPie,
  Layers,
  PackageSearch,
  Receipt,
  UserRound,
  Settings,
  LogOut,
  Tag,
} from "lucide-react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Link } from "react-router-dom";
import { Tooltip } from "@heroui/react";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser, setUser, clearUser } from "@/features/auth/authSlice";
import axios from "@/utils/axios.customize";

const HomeAdmin = () => {
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user, loading, authChecked } = useSelector((state) => state.auth);

  const fetchUserInfo = async () => {
    try {
      const response = await axios.get("/api/users/profile", {
        withCredentials: true,
      });

      console.log("response", response);

      if (response.status === 200) {
        dispatch(setUser(response.data));

        if (response.data.role === "client") {
          navigate("/");
          return;
        }
      } else {
        dispatch(clearUser());
        navigate("/admin/login");
      }
    } catch (error) {
      console.error("Error fetching user info:", error);
      dispatch(clearUser());
      navigate("/admin/login");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUserInfo();
  }, []);

  useEffect(() => {
    if (authChecked && !loading && !isLoading) {
      if (!user) {
        console.log("No user found, redirecting to login");
        navigate("/admin/login");
      } else if (user.role === "client") {
        console.log("User is client, redirecting to home", user);
        navigate("/");
        alert("Bạn không có quyền truy cập trang admin");
      } else {
        console.log("User has access, role:", user.role);
      }
    }
  }, [user, loading, authChecked, isLoading, navigate]);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate("/admin/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const getActiveLabel = (pathname) => {
    switch (pathname) {
      case "/admin":
      case "/admin/":
        return "Dashboard";
      case "/admin/category":
        return "Category";
      case "/admin/tag":
        return "Tag";
      case "/admin/product":
        return "Product";
      case "/admin/order":
        return "Order";
      case "/admin/user":
        return "Users";
      default:
        return "Dashboard";
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="h-screen w-screen flex">
      <div className="h-[calc(100vh-1rem)] w-20 bg-gray-900 text-white flex flex-col items-center py-5 rounded-lg m-2">
        <div className="relative group mb-10 cursor-pointer">
          <Avatar>
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <span className="absolute z-50 left-16 top-1/2 -translate-y-1/2 px-2 py-1 bg-gray-700 text-xs text-white rounded opacity-0 group-hover:opacity-100 transition">
            {user?.email}
          </span>
        </div>

        <div className="flex-1 flex flex-col gap-6 mt-5">
          <Link to="/admin/">
            <SidebarItem
              icon={ChartPie}
              label="Dashboard"
              isActive={getActiveLabel(location.pathname) === "Dashboard"}
            />
          </Link>
          <Link to="/admin/category">
            <SidebarItem
              icon={Layers}
              label="Category"
              isActive={getActiveLabel(location.pathname) === "Category"}
            />
          </Link>
          <Link to="/admin/tag">
            <SidebarItem
              icon={Tag}
              label="Tag"
              isActive={getActiveLabel(location.pathname) === "Tag"}
            />
          </Link>
          <Link to="/admin/product">
            <SidebarItem
              icon={PackageSearch}
              label="Product"
              isActive={getActiveLabel(location.pathname) === "Product"}
            />
          </Link>
          <Link to="/admin/order">
            <SidebarItem
              icon={Receipt}
              label="Order"
              isActive={getActiveLabel(location.pathname) === "Order"}
            />
          </Link>
          {user?.role === "admin" && (
            <Link to="/admin/user">
              <SidebarItem
                icon={UserRound}
                label="Users"
                isActive={getActiveLabel(location.pathname) === "Users"}
              />
            </Link>
          )}
        </div>

        <div className="mb-5" onClick={handleLogout}>
          <SidebarItem icon={LogOut} label="Logout" isActive={false} />
        </div>
      </div>

      <div className="w-full h-[calc(100vh-1rem)] bg-white rounded-lg mt-2 mb-2 mr-2 shadow-2xl overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
};

export default HomeAdmin;
