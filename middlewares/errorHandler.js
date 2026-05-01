export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // membedakan error optional vs programming error
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (err, req, res, next) => {
  let error = {...err};
  error.message = err.message;

  // log error debugging
  console.error("Error: ", err);

  // mongoose bad objectId
  if (err.name === "CastError") {
    const message = "Resource tidak ditemukan";
    error = new AppError(message, 400);
  }

  // mongoose duplicate key (data duplikat)
  if (err.code === 11000) {
    const message = "Data sudah ada, nggak boleh duplikat";
    error = new AppError(message, 400);
  }

  // mongoose validation error
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map(val => val.message)
      .join(", ");
    error = new AppError(message, 400);
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Server Error",
    ...(process.env.NODE_ENV === "development" && {stack: err.stack}),
  });
};
