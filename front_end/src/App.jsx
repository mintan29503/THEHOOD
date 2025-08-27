import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { HomeShop } from "./pages/shop/homeShop";
import HomeAdmin from "./pages/admin/homeAdmin";
import { LoginAdmin } from "./pages/admin/loginAdmin";
import { LoginShop } from "./pages/shop/loginShop";
import { RegisterShop } from "./pages/shop/registerShop";
import { CategoryAdmin } from "./layouts/admin/categoryAdmin";
import { TagAdmin } from "./layouts/admin/tagAdmin";
import { DashBoardAdmin } from "./layouts/admin/dashboardAdmin";
import { OrderAdmin } from "./layouts/admin/orderAdmin";
import { ProductAdmin } from "./layouts/admin/productAdmin";
import { UserAdmin } from "./layouts/admin/userAdmin";
import "./styles/font.css";
import { HomePage } from "./pages/shop/homePage";
import { AboutUs } from "./pages/shop/aboutUs";
import { DetailProduct } from "./pages/shop/detailProduct";
import { ProductProvider } from "./context/ProductsContext";
import { CartProvider } from "./context/CartContext";
import { HomeContent } from "./pages/shop/homeContent";
import { CheckOut } from "./pages/shop/checkOut";
import { UserProvider } from "./context/UserContext";
import PaymentResult from "./pages/shop/payment-result.jsx";
import SuccessNotification from "./components/shop/SuccessNotification";
import { TestLayout } from "./pages/shop/testLayout";
import VerifyEmail from "./pages/shop/verifyEmail";
import ForgotPassword from "./pages/shop/forgotPassword";
import ResetPassword from "./pages/shop/resetPassword";
import GoogleAuthSuccess from "./pages/shop/googleSeccess";
const App = () => {
  return (
    <UserProvider>
      <ProductProvider>
        <CartProvider>
          <Router>
            <Routes>
              <Route path="/" element={<HomePage />}>
                <Route path="" element={<HomeContent />} />
                <Route path="/shop" element={<HomeShop />} />
                <Route path="about-us" element={<AboutUs />} />
                <Route path="checkout" element={<CheckOut />} />
                <Route
                  path="detail-product/:productId"
                  element={<DetailProduct />}
                />
                <Route path="/test" element={<TestLayout />} />
                <Route path="/success" element={<SuccessNotification />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route
                  path="/auth/google/success"
                  element={<GoogleAuthSuccess />}
                />
              </Route>
              <Route path="login" element={<LoginShop />} />
              <Route path="register" element={<RegisterShop />} />
              <Route path="payment-result" element={<PaymentResult />} />

              <Route path="/admin" element={<HomeAdmin />}>
                <Route path="category" element={<CategoryAdmin />} />
                <Route path="tag" element={<TagAdmin />} />
                <Route path="" element={<DashBoardAdmin />} />
                <Route path="product" element={<ProductAdmin />} />
                <Route path="order" element={<OrderAdmin />} />
                <Route path="user" element={<UserAdmin />} />
              </Route>
              <Route path="/admin/login" element={<LoginAdmin />} />
            </Routes>
          </Router>
        </CartProvider>
      </ProductProvider>
    </UserProvider>
  );
};

export default App;
