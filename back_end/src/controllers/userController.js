const { validationResult } = require("express-validator");
const userService = require("../services/userService");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const bcrypt = require("bcrypt");

exports.registerUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { name, email, password } = req.body;
    const token = await userService.registerUser(name, email, password);
    res.json({ token });
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
};

exports.registerUserByAdmin = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  try {
    const { name, email, password, role } = req.body;
    const token = await userService.registerUserByAdmin(
      name,
      email,
      password,
      role
    );
    res.json({ token });
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    const result = await userService.verifyEmail(token);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ msg: error.message });
  }
};

exports.resendVerificationEmail = async (req, res) => {
  try {
    const result = await userService.resendVerificationEmail(req.user.id);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ msg: error.message });
  }
};

exports.checkEmailVerification = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: "Không tìm thấy người dùng" });
    }

    res
      .status(200)
      .json({ isEmailVerified: user.verificationStatus === "verified" });
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

exports.loginUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { email, password } = req.body;

    const user = await userService.loginUser(email, password);

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
    });

    res.json({
      message: "Đăng nhập thành công!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isEmailVerified: user.verificationStatus === "verified",
      },
    });
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
};

exports.getUserProfile = async (req, res) => {
  try {
    const user = await userService.getUserById(req.user.id);
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUser();
    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.updateUserProfile = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const checkPassword = await userService.checkPassword(
      req.user.id,
      password
    );
    if (!checkPassword) {
      throw new Error("Mật khẩu không đúng");
    } else {
      const updatedUser = await userService.updateUserProfile(req.user.id, {
        name,
        email,
      });
      res.json(updatedUser);
    }
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await userService.deleteUser(req.params.id);
    res.json({ msg: "User deleted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body;
    const checkPassword = await userService.checkPassword(
      req.user.id,
      currentPassword
    );
    if (!checkPassword) {
      throw new Error("Mật khẩu không");
    }
    await userService.changePassword(req.user.id, currentPassword, newPassword);
    res.json({ msg: "Password updated successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedUser = await userService.updateUserStatus(id, status);
    res.json({
      message: "User status updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const updatedUser = await userService.updateUserRole(
      req.params.id,
      req.body.role
    );
    res.json({ message: "User role updated successfully", user: updatedUser });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.logoutUser = async (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  res.status(200).json({ message: "Đăng xuất thành công" });
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ msg: "Vui lòng cung cấp email" });
    }

    const success = await userService.sendPasswordResetEmail(email);

    res.json({
      success: true,
      message:
        "Nếu email tồn tại trong hệ thống, một hướng dẫn đặt lại mật khẩu sẽ được gửi đến địa chỉ email đó.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ msg: "Đã xảy ra lỗi khi xử lý yêu cầu" });
  }
};

exports.verifyResetToken = async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) {
      return res.status(400).json({ msg: "Token không hợp lệ", valid: false });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.type !== "password-reset" || !decoded.userId) {
      return res.status(400).json({ msg: "Token không hợp lệ", valid: false });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res
        .status(400)
        .json({ msg: "Người dùng không tồn tại", valid: false });
    }

    res.json({ valid: true });
  } catch (error) {
    console.error("Verify reset token error:", error);
    if (error.name === "TokenExpiredError") {
      return res
        .status(400)
        .json({ msg: "Link đặt lại mật khẩu đã hết hạn", valid: false });
    }
    res.status(400).json({ msg: "Token không hợp lệ", valid: false });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ msg: "Thiếu thông tin cần thiết" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ msg: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.type !== "password-reset") {
      return res.status(400).json({ msg: "Token không hợp lệ" });
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(404).json({ msg: "Người dùng không tồn tại" });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    await user.save();

    res.json({ success: true, message: "Mật khẩu đã được đặt lại thành công" });
  } catch (error) {
    console.error("Reset password error:", error);
    if (error.name === "TokenExpiredError") {
      return res.status(400).json({ msg: "Link đặt lại mật khẩu đã hết hạn" });
    }
    res.status(400).json({ msg: "Token không hợp lệ hoặc đã hết hạn" });
  }
};
