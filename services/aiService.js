import axios from "axios";
import Product from "../models/Product.js";
import {RateLimiter} from "../utils/rateLimiter.js";

const geminiLimiter = new RateLimiter(60, 60 * 1000);

class AIService {
  constructor() {
    this.apiKey = process.env.GOOGLE_AI_API_KEY;
    this.geminiURL =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

    // cache untuk reduce api calls
    this.responseCache = new Map();
    this.CACHE_TTL = 60 * 60 * 1000; // 1 hour

    if (!this.apiKey) {
      console.warn("GOOGLE_AI_API_KEY not configured. AI features disabled.");
    }
  }

  async getHealthRecommendation(userQuestion) {
    try {
      // 1. check cache first
      const cacheKey = userQuestion.toLowerCase().trim();
      const cached = this.responseCache.get(cacheKey);

      if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
        console.log("Returning cached AI response");
        return {...cached.data, cached: true};
      }

      // 2. fetch available products dari db
      const products = await Product.find({isActive: true})
        .select("name category price description manufacturer")
        .limit(30);

      if (products.length === 0) {
        return {
          success: false,
          message: "Belum ada produk di database untuk rekomendasi",
        };
      }

      const productList = products
        .map(
          product =>
            `- ${product.name} (${product.category}): ${product.description || "Produk kesehatan berkualitas"}. Harga: Rp ${product.price.toLocaleString("id-ID")}. Produsen: ${product.manufacturer}`,
        )
        .join("\n");

      // 4. create comprehensive prompt
      const prompt = `Anda adalah HealthBot, asisten apotek digital untuk aplikasi Health E-Commerce. 
Tugasmu membantu pengguna memilih produk kesehatan yang tepat berdasarkan keluhan atau kebutuhan mereka.
PRODUK YANG TERSEDIA DI TOKO KAMI:
${productList}

PERTANYAAN PENGGUNA:
"${userQuestion}"

INSTRUKSI JAWABAN:
1. Jawab dalam Bahasa Indonesia yang ramah, natural, dan mudah dipahami
2. Rekomendasikan MAKSIMAL 3 produk yang PALING relevan dengan pertanyaan
3. Jelaskan KENAPA setiap produk cocok untuk kebutuhan user (benefit-nya apa)
4. Sebutkan nama produk PERSIS seperti di list (penting untuk matching!)
5. Jangan recommend produk yang tidak ada di list
6. Akhiri dengan disclaimer: "Untuk kondisi serius, konsultasikan dengan dokter"
7. Format jawaban natural seperti berbicara dengan customer, bukan bullet points!

JAWABAN:`;

      // 5. call gemini api
      await geminiLimiter.wait();
      const response = await axios.post(
        `${this.geminiURL}?key=${this.apiKey}`,
        {
          contents: [{parts: [{text: prompt}]}],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
            topP: 0.95,
            topK: 40,
          },
        },
        {
          headers: {"Content-Type": "application/json"},
          timeout: 30000, // 30 seconds
        },
      );

      // 6. extract ai answer
      const aiAnswer = response.data.candidates[0].content.parts[0].text;

      // 7. extract mentioned products dari ai response
      const recommendedProducts = this.extractRecommendations(
        aiAnswer,
        products,
      );

      // 8. build result
      const result = {
        success: true,
        answer: aiAnswer,
        recommendedProducts: recommendedProducts,
        totalAvailable: products.length,
        timestamp: new Date(),
      };

      // 9. cache result
      this.responseCache.set(cacheKey, {
        data: result,
        timestamp: Date.now(),
      });

      return result;
    } catch (error) {
      console.error("Gemini AI Error:", error.response?.data || error.message);
      return {
        success: false,
        message: "AI service temporarily unavailable",
        fallback:
          "Silakan browse produk kami atau hubungi customer service untuk bantuan personalized.",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      };
    }
  }

  extractRecommendations(aiText, products) {
    const recommendations = [];

    // check which product names are mentioned in AI response
    products.forEach(product => {
      // check exact name match (case insensitive)
      const mentioned = aiText
        .toLowerCase()
        .includes(product.name.toLowerCase());

      if (mentioned) {
        recommendations.push({
          id: product._id,
          name: product.name,
          category: product.category,
          price: product.price,
          description: product.description,
        });
      }
    });

    // return max 3 recommendations
    return recommendations.slice(0, 3);
  }

  clearCache() {
    this.responseCache.clear();
    console.log("AI cache cleared");
  }
}

export default new AIService();
