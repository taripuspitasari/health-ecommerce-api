// jalankan: node script/seed.js
import "dotenv/config";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import connectDB from "../config/database.js";

// todo: buat array sample product 10
const products = [
  {
    name: "Vitamin C 1000mg",
    description: "Suplemen vitamin C untuk meningkatkan daya tahan tubuh",
    category: "Vitamin",
    price: 85000,
    stock: 50,
    manufacturer: "PT Sehat Sejahtera",
    imageUrl: "/images/vitamin-c.jpg",
  },
  {
    name: "Vitamin D3 2000 IU",
    description: "Suplemen vitamin D untuk kesehatan tulang",
    category: "Vitamin",
    price: 120000,
    stock: 30,
    manufacturer: "PT Sehat Alami",
    imageUrl: "/images/vitamin-d.jpg",
  },
  {
    name: "Omega-3 Fish Oil",
    description: "Suplemen minyak ikan untuk kesehatan jantung",
    category: "Supplement",
    price: 200000,
    stock: 25,
    manufacturer: "PT Nutri Health",
    imageUrl: "/images/omega3.jpg",
  },
  {
    name: "Zinc Picolinate",
    description: "Mineral penting untuk imunitas dan kesehatan kulit",
    category: "Supplement",
    price: 95000,
    stock: 40,
    manufacturer: "PT Nutri Health",
    imageUrl: "/images/zinc.jpg",
  },
  {
    name: "Paracetamol 500mg",
    description: "Obat penurun demam dan pereda nyeri",
    category: "Medicine",
    price: 15000,
    stock: 100,
    manufacturer: "PT Pharma Jaya",
    imageUrl: "/images/paracetamol.jpg",
  },
  {
    name: "Tensimeter Digital",
    description: "Alat pengukur tekanan darah otomatis",
    category: "Medical Equipment",
    price: 450000,
    stock: 15,
    manufacturer: "MedTech Indonesia",
    imageUrl: "/images/tensimeter.jpg",
  },
  {
    name: "Multivitamin Kids",
    description: "Vitamin kunyah untuk pertumbuhan anak",
    category: "Vitamin",
    price: 75000,
    stock: 60,
    manufacturer: "PT Sehat Alami",
    imageUrl: "/images/kids-vitamin.jpg",
  },
  {
    name: "Thermometer Infrared",
    description: "Termometer tembak non-kontak",
    category: "Medical Equipment",
    price: 250000,
    stock: 20,
    manufacturer: "MedTech Indonesia",
    imageUrl: "/images/thermometer.jpg",
  },
  {
    name: "Obat Batuk Herbal",
    description: "Sirup pereda batuk dengan bahan alami",
    category: "Medicine",
    price: 35000,
    stock: 80,
    manufacturer: "PT Herbal Indonesia",
    imageUrl: "/images/obat-batuk.jpg",
  },
  {
    name: "Masker Medis 3-Ply",
    description: "Masker pelindung pernapasan isi 50pcs",
    category: "Medical Equipment",
    price: 50000,
    stock: 200,
    manufacturer: "PT Sehat Sejahtera",
    imageUrl: "/images/masker.jpg",
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Hapus semua produk yang ada
    await Product.deleteMany();
    console.log("🗑️ Produk lama dihapus");

    // Insert produk baru
    const createdProducts = await Product.insertMany(products);
    console.log(`${createdProducts.length} produk berhasil ditambahkan!`);

    console.log("\n Sample Product IDs:");
    createdProducts.slice(0, 3).forEach(product => {
      console.log(` -${product.name}: ${product._id}`);
    });

    console.log("\n Database seeding selesai!");
    process.exit(0);
  } catch (error) {
    console.error("Seeding error: ", error);
    process.exit(1);
  }
};

seedDatabase();
