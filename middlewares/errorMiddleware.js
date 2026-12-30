const ApiError = require("../utils/apiError");

const sendErrorForDev = (error, res) =>
  res.status(error.statusCode).json({
    status: error.status,
    error: error,
    message: error.message,
    stack: error.stack,
  });

const sendErrorForProd = (error, res) =>
  res.status(error.statusCode).json({
    status: error.status,
    message: error.message,
  });

const handleJwtSihnature = () =>
  new ApiError("Invalid token, please login again", 401);

const handleJwtExpired = () =>
  new ApiError("Expired token, please login again", 401);

// Data breaks schema rules
const handleValidationError = (error) =>
  new ApiError(
    Object.values(error.errors)
      .map((item) => item.message)
      .join(", "),
    400,
  );

// Wrong type, like invalid id
const handleCastError = (error) =>
  new ApiError(`Invalid ${error.path}: ${error.value}`, 400);

// Unique field is used before
const handleDuplicateKey = (error) =>
  new ApiError(
    `${Object.keys(error.keyValue || {}).join(", ") || "Value"} already exist`,
    409,
  );

const handleUploadError = (error) => new ApiError(error.message, 400);

const globalError = (error, req, res, next) => {
  if (error.name === "JsonWebTokenError") {
    error = handleJwtSihnature();
  }
  if (error.name === "TokenExpiredError") {
    error = handleJwtExpired();
  }
  if (error.name === "ValidationError") {
    error = handleValidationError(error);
  }
  if (error.name === "CastError") {
    error = handleCastError(error);
  }
  if (error.code === 11000) {
    error = handleDuplicateKey(error);
  }
  if (error.name === "MulterError") {
    error = handleUploadError(error);
  }

  error.statusCode = error.statusCode || 500;
  error.status = error.status || "Error";

  if (process.env.NODE_ENV === "development") {
    sendErrorForDev(error, res);
  } else {
    sendErrorForProd(error, res);
  }
};

module.exports = globalError;
