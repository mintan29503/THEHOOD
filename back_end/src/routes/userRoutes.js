const express = require("express");
const router = express.Router();
const handleUser = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const staffMiddleware = require("../middleware/staffMiddleware");
const {
  validateRegister,
  validateLogin,
  validateUpdateProfile,
  validateChangePassword,
} = require("../middleware/validateMiddleware");

router.post("/register", handleUser.registerUser);
router.post("/login", handleUser.loginUser);

router.get("/profile", authMiddleware, handleUser.getUserProfile);
router.get("/alluser", handleUser.getAllUsers);

router.put("/profile/update", authMiddleware, handleUser.updateUserProfile);

router.put(
  "/profile/change-password",
  authMiddleware,
  handleUser.changePassword
);

router.delete("/:id", authMiddleware, adminMiddleware, handleUser.deleteUser);
router.put(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  handleUser.updateStatus
);
module.exports = router;

router.post(
  "/register-with-role",
  authMiddleware,
  adminMiddleware,
  handleUser.registerUserByAdmin
);

router.put(
  "/role/:id",
  authMiddleware,
  adminMiddleware,
  handleUser.updateUserRole
);

router.put(
  "/status/:id",
  authMiddleware,
  adminMiddleware,
  handleUser.updateStatus
);

router.post("/logout", handleUser.logoutUser);

router.get("/verify-email", handleUser.verifyEmail);
router.post(
  "/resend-verification",
  authMiddleware,
  handleUser.resendVerificationEmail
);
router.get(
  "/email-verification-status",
  authMiddleware,
  handleUser.checkEmailVerification
);

router.post("/forgot-password", handleUser.forgotPassword);
router.post("/reset-password", handleUser.resetPassword);
router.get("/verify-reset-token", handleUser.verifyResetToken);
