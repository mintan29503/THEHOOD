const express = require("express");
const passport = require("../config/passport");
const googleAuthController = require("../controllers/googleAuthController");
const router = express.Router();

router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${process.env.FRONTEND_URL}/`,
    session: false,
  }),
  googleAuthController.googleCallback
);

module.exports = router;
