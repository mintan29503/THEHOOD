const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const emailService = require("./emailService");

exports.registerUser = async (name, email, password) => {
  let user = await User.findOne({ email });

  if (user) {
    if (user.verificationStatus === "expired") {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      user.name = name;
      user.password = hashedPassword;
      user.verificationStatus = "pending";
      user.verificationExpires = new Date(Date.now() + 5 * 60 * 1000);

      await user.save();
    } else if (
      user.verificationStatus === "pending" &&
      user.verificationExpires > new Date()
    ) {
      throw new Error(
        "Email đang chờ xác thực. Vui lòng kiểm tra hộp thư của bạn."
      );
    } else {
      throw new Error(
        "Email đã được đăng ký. Vui lòng sử dụng email khác hoặc đăng nhập."
      );
    }
  } else {
    const role = "client";
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      verificationStatus: "pending",
      verificationExpires: new Date(Date.now() + 5 * 60 * 1000),
    });

    await user.save();
  }

  const emailVerificationToken = jwt.sign(
    {
      userId: user._id,
      email: user.email,
      type: "email-verification",
    },
    process.env.EMAIL_VERIFICATION_SECRET || process.env.JWT_SECRET,
    { expiresIn: "5m" }
  );

  try {
    await emailService.sendVerificationEmail(
      email,
      emailVerificationToken,
      name
    );
  } catch (error) {
    console.error("Error sending verification email:", error);
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES,
  });

  return { token };
};

exports.verifyEmail = async (token) => {
  try {
    const decoded = jwt.verify(
      token,
      process.env.EMAIL_VERIFICATION_SECRET || process.env.JWT_SECRET
    );

    if (decoded.type !== "email-verification") {
      throw new Error("Token không hợp lệ");
    }

    const user = await User.findById(decoded.userId);
    if (!user) {
      throw new Error("Người dùng không tồn tại");
    }

    if (user.email !== decoded.email) {
      throw new Error("Token không hợp lệ");
    }

    if (user.verificationStatus === "verified") {
      return { message: "Email đã được xác thực trước đó" };
    }

    if (user.verificationExpires < new Date()) {
      user.verificationStatus = "expired";
      await user.save();
      throw new Error("Thời gian xác thực đã hết hạn. Vui lòng đăng ký lại.");
    }

    user.verificationStatus = "verified";
    await user.save();

    return { message: "Xác thực email thành công" };
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      try {
        const decoded = jwt.decode(token);
        if (decoded && decoded.userId) {
          const user = await User.findById(decoded.userId);
          if (user) {
            user.verificationStatus = "expired";
            await user.save();
          }
        }
      } catch (err) {
        console.error("Error updating user status:", err);
      }
      throw new Error("Link xác thực đã hết hạn");
    }
    throw error;
  }
};

exports.updateExpiredVerifications = async () => {
  try {
    const now = new Date();
    await User.updateMany(
      {
        verificationStatus: "pending",
        verificationExpires: { $lt: now },
      },
      {
        $set: { verificationStatus: "expired" },
      }
    );
    console.log("Updated expired verification statuses");
  } catch (error) {
    console.error("Error updating expired verifications:", error);
  }
};

exports.registerUserByAdmin = async (name, email, password, role) => {
  const verificationStatus = "verified";
  let user = await User.findOne({ email });
  if (user) throw new Error("User already exists");
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  user = new User({
    name,
    email,
    password: hashedPassword,
    role,
    verificationStatus,
  });
  await user.save();

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES,
  });

  return { token };
};

exports.loginUser = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user) throw new Error("Email/password is incorrect");
  console.log(user.name, user.verificationExpires, user.verificationStatus);

  if (user.status === "Banned")
    throw new Error("Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.");

  if (user.verificationStatus === "pending") {
    if (user.verificationExpires < new Date()) {
      user.verificationStatus = "expired";
      await user.save();
      throw new Error(
        "Tài khoản chưa được xác thực và đã hết hạn. Vui lòng đăng ký lại."
      );
    }
    throw new Error(
      "Tài khoản chưa được xác thực. Vui lòng kiểm tra email để xác thực."
    );
  } else if (user.verificationStatus === "expired") {
    throw new Error("Tài khoản đã hết hạn xác thực. Vui lòng đăng ký lại.");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Email/password is incorrect");

  return user;
};

exports.checkPassword = async (userId, password) => {
  console.log(userId, password);
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Email/password is incorrect");

  return true;
};

exports.getUserById = async (userId) => {
  const user = await User.findById(userId).select("-password");
  if (!user) throw new Error("User not found");
  return user;
};

exports.getAllUser = async () => {
  const users = await User.aggregate([
    {
      $lookup: {
        from: "orders",
        localField: "_id",
        foreignField: "userId",
        as: "orders",
      },
    },
    {
      $project: {
        password: 0,
      },
    },
  ]);

  return users;
};

exports.updateUserProfile = async (userId, updateData) => {
  const { name, email } = updateData;
  let user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  if (email && email !== user.email) {
    let existingUser = await User.findOne({ email });
    if (existingUser) throw new Error("Email already in use");
  }

  user.name = name || user.name;
  user.email = email || user.email;

  await user.save();
  return user;
};

exports.deleteUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  await User.findByIdAndDelete(userId);
  return { message: "User deleted successfully" };
};

exports.changePassword = async (userId, oldPassword, newPassword) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) throw new Error("Incorrect old password");

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);

  await user.save();
  return { message: "Password changed successfully" };
};

exports.updateUserStatus = async (userId, newStatus) => {
  const allowedStatuses = ["Active", "Warning", "Banned"];

  if (!allowedStatuses.includes(newStatus)) {
    throw new Error("Invalid status value");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { status: newStatus },
    { new: true }
  );

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

exports.updateUserRole = async (id, role) => {
  const allowedRoles = ["client", "staff", "admin"];
  if (!allowedRoles.includes(role)) throw new Error("Invalid role");

  return await User.findByIdAndUpdate(id, { role }, { new: true }).select(
    "-password"
  );
};

exports.sendPasswordResetEmail = async (email) => {
  const user = await User.findOne({ email });

  if (!user) {
    return false;
  }

  const resetToken = jwt.sign(
    {
      userId: user._id,
      email: user.email,
      type: "password-reset",
    },
    process.env.JWT_SECRET,
    { expiresIn: "5m" }
  );

  try {
    await emailService.sendPasswordResetEmail(email, resetToken, user.name);
    return true;
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw new Error("Không thể gửi email đặt lại mật khẩu");
  }
};
