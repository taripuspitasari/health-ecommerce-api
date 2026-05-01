import Review from "../models/Review.js";

/**
 * CREATE - Buat review baru
 */
export async function createReview(data) {
  try {
    const review = await Review.create(data);
    return {
      success: true,
      data: review,
      message: "Review created successfully",
    };
  } catch (error) {
    return {success: false, error: error.message};
  }
}

/**
 * READ - Get reviews untuk product tertentu
 */
export async function getProductReviews(productId) {
  try {
    const reviews = await Review.find({productId})
      .populate("userId", "fullname email")
      .sort({createdAt: -1});
    return {
      success: true,
      count: reviews.length,
      data: reviews,
    };
  } catch (error) {
    return {success: false, error: error.message};
  }
}

/**
 * READ - Get reviews by user
 */
export async function getUserReviews(userId) {
  try {
    const reviews = await Review.find({userId})
      .populate("productId", "name imageUrl price")
      .sort({createdAt: -1});
    return {
      success: true,
      count: reviews.length,
      data: reviews,
    };
  } catch (error) {
    return {success: false, error: error.message};
  }
}

/**
 * UPDATE - Update review
 */
export async function updateReview(id, updates) {
  try {
    const review = await Review.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });
    if (!review) {
      return {success: false, error: "Review not found"};
    }
    return {
      success: true,
      message: "Review updated successfully",
      data: reviews,
    };
  } catch (error) {
    return {success: false, error: error.message};
  }
}

/**
 * DELETE - Delete review
 */
export async function deleteReview(id) {
  try {
    const review = await Review.findByIdAndDelete(id);
    if (!review) {
      return {success: false, error: "Review not found"};
    }
    return {
      success: true,
      message: "Review deleted successfully",
    };
  } catch (error) {
    return {success: false, error: error.message};
  }
}
