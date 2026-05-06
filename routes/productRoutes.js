import express from "express";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  updateProduct,
} from "../controllers/productController.js";
import {authenticateToken} from "../middlewares/authenticateToken.js";
import {authorizeRole, authorizePermission} from "../middlewares/authorize.js";

const router = express.Router();

router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.post(
  "/",
  authenticateToken,
  authorizePermission("products:create"),
  createProduct,
);
router.put("/:id", updateProduct);
router.delete("/:id", authenticateToken, authorizeRole("admin"), deleteProduct);

export default router;
