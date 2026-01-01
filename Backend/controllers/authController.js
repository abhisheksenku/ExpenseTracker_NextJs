const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/* ==============================
   Generate JWT Token
================================ */
const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      isPremium: user.isPremium || false,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
};


/* ==============================
   SIGNUP
================================ */
const signup = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Basic validation
    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = new User({
      name,
      email,
      phone,
      password: hashedPassword,
    });

    await user.save();

    return res.status(201).json({
      message: "User registered successfully",
    });
  } catch (error) {
    console.error("SIGNUP ERROR:", error);
    return res.status(500).json({
      message: "Signup failed",
    });
  }
};

/* ==============================
   LOGIN
================================ */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1️⃣ Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // 2️⃣ Fetch ONLY active (non-deleted) user
    const user = await User.findOne({
      email,
      deletedAt: null, // 🔴 THIS IS THE FIX
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // 3️⃣ Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // 4️⃣ Generate token
    const token = generateAccessToken(user);

    // 5️⃣ Respond
    return res
      .status(200)
      .cookie("token", token, {
        httpOnly: true,
        secure: false, // set true in production (HTTPS)
        sameSite: "lax",
        maxAge: 60 * 60 * 1000,
      })
      .json({
        message: "Login successful",
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          isPremium: user.isPremium || false,
        },
      });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({
      message: "Server error",
    });
  }
};


module.exports ={
  signup,
  loginUser
}