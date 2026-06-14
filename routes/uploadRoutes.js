import express from "express";
import {authenticateToken} from "../middlewares/authenticateToken.js";
import {authorizeRole} from "../middlewares/authorize.js";
import {upload} from "../middlewares/upload.js";
import {
  uploadProductImage,
  deleteImage,
} from "../controllers/productController.js";
import {uploadProfilePhoto} from "../controllers/userController.js";

const router = express.Router();
router.post(
  "/product",
  authenticateToken,
  authorizeRole("admin"),
  upload.single("image"),
  uploadProductImage,
);

router.post(
  "/profile",
  authenticateToken,
  authorizeRole("admin"),
  upload.single("image"),
  uploadProfilePhoto,
);

router.delete("/:publicId", authenticateToken, deleteImage);
export default router;
