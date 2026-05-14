import express from "express";
import {
  createProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  syncProducts,
  updateProduct,
} from "../controllers/productController.js";
import {authenticateToken} from "../middlewares/authenticateToken.js";
import {authorizeRole, authorizePermission} from "../middlewares/authorize.js";

const router = express.Router();

// router.post("/sync", authenticateToken, authorizeRole("admin"), syncProducts);
router.post("/sync", syncProducts);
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
