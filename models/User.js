import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name wajib diisi"],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, "Last name wajib diisi"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email wajib diisi"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Email tidak valid"],
    },
    password: {
      type: String,
      required: [true, "Password wajib diisi"],
      min: [6, "Password minimal 6 karakter"],
      select: false, // no return password saat query by default
    },
    role: {
      type: String,
      enum: {
        values: ["user", "admin"],
        message: "{VALUE} bukan role valid",
      },
      default: "user",
    },
    profilePicture: {
      type: String,
      default: "/images/default-avatar.png",
    },
    profilePicturePublicId: {
      type: String,
    },
  },
  {timestamps: true},
);

userSchema.virtual("fullname").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.set("toJSON", {virtuals: true});
userSchema.set("toObject", {virtuals: true});

// pre-save hook: hash password sebelum save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (error) {
    next(error);
  }
});

// instance method utk compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model("User", userSchema);
