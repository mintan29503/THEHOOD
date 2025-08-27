require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
const cookieParser = require("cookie-parser"); // 💡 Import cookie-parser
const userService = require("./services/userService");
const app = express();
const PORT = process.env.PORT || 5000;
const session = require("express-session");
const passport = require("./config/passport");

connectDB();

app.use(cors({ origin: "http://localhost:4000", credentials: true }));

app.use(cookieParser());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.JWT_SECRET || "your-secret-key",
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());

setInterval(userService.updateExpiredVerifications, 5 * 60 * 1000);
const userRoutes = require("./routes/userRoutes");
const categoryRoutes = require("./routes/categoryRouter");
const addressRoutes = require("./routes/addressRouter");
const cartRoutes = require("./routes/cartRouter");
const cartItemRoutes = require("./routes/cartItemRouter");
const productRoutes = require("./routes/productRouter");
const variationRoutes = require("./routes/variationRouter");
const orderRoutes = require("./routes/orderRouter");
const orderItemRoutes = require("./routes/orderItemRouter");
const statisticsRoutes = require("./routes/statisticsRoutes");
const googleAuthRouter = require("./routes/googleAuthRouter");
const tagRouter = require("./routes/tagRouter");

app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/cart-item", cartItemRoutes);
app.use("/api/products", productRoutes);
app.use("/api/variations", variationRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/order-items", orderItemRoutes);
app.use("/api", statisticsRoutes);
app.use("/api/tags", tagRouter);
app.get("/api/check-cookie", (req, res) => {
  if (!req.cookies?.token) {
    return res.status(401).json({ message: "Không có cookie" });
  }
  res.json({ message: "Có cookie" });
});
app.use("/api/auth", googleAuthRouter);
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
