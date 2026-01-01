const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

// Signup
router.post("/signup", authController.signup);

// Login
router.post("/login", authController.loginUser);

module.exports = router;
