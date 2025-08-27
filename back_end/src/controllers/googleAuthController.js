const jwt = require("jsonwebtoken");
const User = require("../models/User");
const bcrypt = require("bcrypt");

exports.googleCallback = async (req, res) => {
  try {
    const { displayName, emails } = req.user;
    const email = emails[0].value;

    let user = await User.findOne({ email });

    if (!user) {
      const randomPassword = Math.random().toString(36).slice(-8);
      const hashPassword = await bcrypt.hash(randomPassword, 10);

      // Tạo user mới
      user = await User.create({
        name: displayName,
        email,
        password: hashPassword,
        verificationStatus: "verified",
        role: "client",
        status: "Active",
      });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES,
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.redirect(`${process.env.FRONTEND_URL}/auth/google/success`);
  } catch (error) {
    console.error("Google auth error:", error);
    res.redirect(`${process.env.FRONTEND_URL}/`);
  }
};
