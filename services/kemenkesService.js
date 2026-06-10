import axios from "axios";
import Product from "../models/Product.js";
import {retryWithBackoff} from "../utils/retryHelper.js";

/*
    /Medication - Daftar obat-obatan
    /Organization - Fasilitas kesehatan
    /Location - Lokasi layanan
*/

class KemenkesService {
  constructor() {
    this.apiKey = process.env.KEMENKES_API_KEY;
    this.baseURL = "https://api-satusehat-dev.dto.kemkes.go.id/fhir-r4/v1";

    if (!this.apiKey) {
      console.warn("KEMENKES_API_KEY not set.");
    }
  }

  async getMedications(searchQuery = "", limit = 10) {
    try {
      const response = await axios.get(`${this.baseURL}/Medication`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        params: {
          _count: limit,
          name: searchQuery || undefined,
        },
        timeout: 10000,
      });

      // transform FHIR format ke product schema
      const medications = this.transformFHIRData(response.data);
      return {
        success: true,
        count: medications.length,
        data: medications,
        source: "kemenkes",
      };
    } catch (error) {
      console.error("Kemenkes API Error: ", error.message);
      return {
        success: false,
        message: "Failed to fetch from kemenkes API",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      };
    }
  }

  async getMedicationsWithRetry(searchQuery = "", limit = 10) {
    return retryWithBackoff(
      () => this.getMedications(searchQuery, limit),
      3,
      1000,
    );
  }

  transformFHIRData(fhirResponse) {
    if (!fhirResponse.entry || fhirResponse.entry.length === 0) {
      return [];
    }

    return fhirResponse.entry.map(item => {
      const resource = item.resource;
      return {
        kemenkesId: resource.id,
        name: resource.code?.coding[0]?.display || "Unknown",
        category: "Medicine", // default category dr kemenkes
        description: resource.code?.text || "",
        source: "kemenkes",
        retrievedAt: new Date(),
      };
    });
  }

  async syncToDatabase() {
    try {
      console.log("Starting kemenkes sync...");
      // fetch medications
      const result = await this.getMedications("", 15);

      if (!result.success) {
        throw new Error(result.message);
      }

      const saved = [];
      const skipped = [];

      // save each medication to db
      for (const med of result.data) {
        // check if already exists
        const exist = await Product.findOne({kemenkesId: med.kemenkesId});

        if (exist) {
          skipped.push(med.name);
          continue;
        }

        // create new product
        const product = await Product.create({
          name: med.name,
          description: med.description,
          category: med.category,
          price: 0, // Admin must set price manually
          stock: 0, // Admin must set price manually
          manufacturer: "Kemenkes",
          kemenkesId: med.kemenkesId,
        });

        saved.push(product);
      }

      console.log(
        `Sync complete: ${saved.length} new, ${skipped.length} skipped`,
      );

      return {
        success: true,
        message: `Synced ${saved.length} new products from Kemenkes`,
        newProducts: saved.length,
        skippedProducts: skipped.length,
      };
    } catch (error) {
      console.error("Sync failed:", error.message);
      return {
        success: false,
        message: "Database sync failed",
        error: error.message,
      };
    }
  }
}

export default new KemenkesService();
