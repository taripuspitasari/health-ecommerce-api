import Product from "../models/Product.js";

/**
 * CREATE - Buat product baru
 */
export async function createProduct(data) {
  try {
    const product = await Product.create(data);
    return {
      success: true,
      data: product,
      message: "Product created successfully",
    };
  } catch (error) {
    return {success: false, error: error.message};
  }
}

/**
 * READ - Get all products
 */
export async function getAllProducts(filter = {}) {
  try {
    const products = await Product.find({isActive: true, ...filter})
      .sort({createdAt: -1})
      .limit(50);
    return {success: true, data: products, count: products.length};
  } catch (error) {
    return {success: false, error: error.message};
  }
}

/**
 * READ - Get product by ID
 */
export async function getProductById(id) {
  try {
    const product = await Product.findById(id);
    if (!product) {
      return {success: false, error: "Product not found"};
    }
    return {success: true, data: product};
  } catch (error) {
    return {success: false, error: error.message};
  }
}

/**
 * UPDATE - Update product
 */
export async function updateProduct(id, updates) {
  try {
    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true, // return updated document
      runValidators: true, // jalankan schema validation
    });
    if (!product) {
      return {success: false, error: "Product not found"};
    }
    return {
      success: true,
      data: product,
      message: "Product updated successfully",
    };
  } catch (error) {
    return {success: false, error: error.message};
  }
}

/**
 * DELETE - Soft delete product
 */
export async function deleteProduct(id) {
  try {
    const product = await Product.findByIdAndUpdate(
      id,
      {isActive: false},
      {new: true},
    );
    if (!product) {
      return {success: false, error: "Product not found"};
    }
    return {
      success: true,
      message: "Product deleted successfully (soft delete)",
    };
  } catch (error) {
    return {success: false, error: error.message};
  }
}

/**
 * SEARCH - Text search products
 */
export async function searchProduct(keyword) {
  try {
    const products = await Product.find({
      $text: {
        $search: keyword,
      },
      isActive: true,
    }).select("name description price category");
    return {
      success: true,
      count: product.length,
      data: products,
    };
  } catch (error) {
    return {success: false, error: error.message};
  }
}
