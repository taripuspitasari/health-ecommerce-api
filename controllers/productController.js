import Product from "../models/Product.js";
import cloudinaryService from "../services/cloudinaryService.js";
import kemenkesService from "../services/kemenkesService.js";

// ===================================
// CREATE - Bikin produk baru
// ===================================
export const createProduct = async (req, res, next) => {
  try {
    const newProduct = await Product.create(req.body); // ambil data dari request body
    res.status(201).json({
      success: true,
      message: "Product created successfully! 🎉",
      data: newProduct,
    });
  } catch (error) {
    next(error);
  }
};

// ===================================
// READ - Ambil semua produk
// ===================================
export const getAllProducts = async (req, res, next) => {
  try {
    const {category, minPrice, maxPrice, search} = req.query; // Mengambil data dari query parameter (misalnya: /products?category=vitamin)
    let query = {isActive: true};
    if (category) {
      query.category = category;
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) {
      query.$text = {$search: search};
    }

    const products = await Product.find(query);
    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// ===================================
// READ - Ambil satu produk by ID
// ===================================
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product is not found 😢",
      });
    }
    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// ===================================
// UPDATE - Update produk
// ===================================
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product is not found 😢",
      });
    }
    res.status(200).json({
      success: true,
      message: "Product updated successfully! 🎉",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// ===================================
// DELETE - Hapus produk
// ===================================
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product is not found 😢",
      });
    }
    res.status(200).json({
      success: true,
      message: "Product deleted successfully! 🎉",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

export const syncProducts = async (req, res, next) => {
  try {
    const result = await kemenkesService.syncToDatabase();
    res.status(200).json({
      success: true,
      message: result.message,
      data: {
        newProducts: result.newProducts,
        skippedProducts: result.skippedProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMedications = async (req, res, next) => {
  try {
    const {search = "", limit = 10} = req.query;
    const result = await kemenkesService.getMedicationsWithRetry(search, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const uploadProductImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }
    const result = await cloudinaryService.uploadImage(req.file);
    res.json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteImage = async (req, res) => {
  try {
    const result = await cloudinaryService.deleteImage(req.params.publicId);
    res.json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
