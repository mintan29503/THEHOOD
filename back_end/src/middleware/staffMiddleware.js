const User = require("../models/User");

const adminMiddleware = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    console.log(req.user.id);
    if (!user || user.role == "client") {
      return res
        .status(403)
        .json({ msg: "Access denied, Staff and Admin only" });
    }
    next();
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

module.exports = adminMiddleware;
