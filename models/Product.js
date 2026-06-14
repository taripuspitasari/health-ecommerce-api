import mongoose from "mongoose";
// product - category many-to-many

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Nama produk wajib diisi"],
      trim: true,
      maxlength: [100, "Nama maksimal 100 karakter"],
    },
    description: {
      type: String,
      required: [true, "Deskripsi wajib diisi"],
    },
    category: {
      type: String,
      required: [true, "Kategori wajib diisi"],
      enum: {
        values: [
          "Vitamin",
          "Supplement",
          "Medical Equipment",
          "Medicine",
          "Other",
        ],
        message: "{VALUE} bukan kategori valid",
      },
    },
    price: {
      type: Number,
      required: [true, "Harga wajib diisi"],
      min: [1, "Harga harus positif"],
    },
    stock: {
      type: Number,
      min: [0, "Stock tidak boleh negatif"],
      default: 0,
    },
    manufacturer: {
      type: String,
      required: [true, "Manufacturer wajib diisi"],
    },
    imageUrl: {
      type: String,
      default: "/images/default-product.jpg",
    },
    imagePublicId: {
      type: String, // cloudinary public id
    },
    imageVariants: {
      thumbnail: String,
      medium: String,
      large: String,
      original: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Otomatis membuat createdAt dan updatedAt
  },
);

productSchema.index({name: "text", description: "text"});

export default mongoose.model("Product", productSchema);
