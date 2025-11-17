const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user.js");
const { saveRedirectUrl } = require("../middleware");
const wrapAsync = require("../utils/wrapAsync");


const userController = require("../controllers/users.js");

// -------------------- SIGNUP --------------------
router.get("/signup", userController.renderSignupForm);

router.post("/signup", wrapAsync(userController.signup));

// -------------------- LOGIN --------------------
router.get("/login", userController.renderLoginForm);

router.post(
    "/login",
    saveRedirectUrl,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true,
    }),
  userController.login
);

// -------------------- LOGOUT --------------------
router.post("/logout", userController.logout);

module.exports = router;
