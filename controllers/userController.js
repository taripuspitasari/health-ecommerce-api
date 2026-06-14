import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User";
import cloudinaryService from "../services/cloudinaryService.js";

export async function login(email, password) {
  try {
    const user = await User.findOne({email}).select("+password");
    if (!user) {
      return {
        success: false,
        message: "Invalid credentials",
      };
    }

    // const isMatch = await bcrypt.compare(password, user.password);
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return {
        success: false,
        message: "Invalid credentials",
      };
    }

    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {expiresIn: process.env.JWT_EXPIRES_IN || "24h"},
    );

    return {
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch (error) {
    return {
      success: false,
      message: "Login failed",
      error: error.message,
    };
  }
}

export const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }
    const result = await cloudinaryService.uploadProfilePhoto(req.file);
    res.json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
