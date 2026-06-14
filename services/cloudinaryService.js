import {v2 as cloudinary} from "cloudinary";

class CloudinaryService {
  constructor() {
    // configure cloudinary
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      console.warn("Cloudinary not configured. Image uploads disabled.");
    }
  }

  async uploadImage(file, folder = "products") {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: `health-ecommerce/${folder}`,
        resource_type: "auto",
        transformation: [
          {
            width: 1200,
            height: 1200,
            crop: "limit",
            quality: "auto:good",
            fetch_format: "auto",
          },
        ],
      });
      return {
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        width: result.width,
        height: result.height,
        size: result.bytes,
      };
    } catch (error) {
      console.error("Cloudinary upload error:", error.message);
      return {
        message: "Failed to upload image",
      };
    }
  }

  async uploadProfilePicture(file) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: "health-ecommerce/profiles",
        transformation: [
          {
            width: 400,
            height: 400,
            crop: "fill",
            gravity: "face",
            quality: "auto:good",
            fetch_format: "auto",
          },
          {
            radius: "max",
          },
        ],
      });
      return {
        success: true,
        url: result.secure_url,
        publicId: result.public_id,
      };
    } catch (error) {
      console.error("Cloudinary upload error:", error.message);
      return {
        success: false,
        message: "Failed to upload profile picture",
      };
    }
  }

  async deleteImage(publicId) {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      if (result.result === "ok") return {success: true};
      return {success: false, message: "Image not found or already deleted"};
    } catch (error) {
      console.error("Delete image error", error.message);
      return {
        message: "Failed to delete image",
      };
    }
  }

  getThumbnailUrl(publicId, width = 200, height = 200) {
    return cloudinary.url(publicId, {
      transformation: [
        {
          width,
          height,
          crop: "fill",
          quality: "auto:low",
          fetch_format: "auto",
        },
      ],
    });
  }

  getProductImageVariants(publicId) {
    return {
      thumbnail: this.getThumbnailUrl(publicId, 150, 150),
      medium: this.getThumbnailUrl(publicId, 500, 500),
      large: this.getThumbnailUrl(publicId, 1200, 1200),
      original: cloudinary.url(publicId),
    };
  }
}

export default new CloudinaryService();
