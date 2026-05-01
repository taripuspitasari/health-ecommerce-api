import {body, validationResult} from "express-validator";

export const registerValidation = [
  body("email").isEmail().withMessage("Email tidak valid").normalizeEmail(),
  body("password")
    .isLength({min: 8})
    .withMessage("Password minimal 8 karakter")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
    .withMessage(
      "Password harus include uppercase, lowercase, number, dan special character",
    ),
  body("name")
    .trim()
    .isLength({min: 2, max: 50})
    .withMessage("Nama 2-50 karakter")
    .escape(), // escape html characters
];
