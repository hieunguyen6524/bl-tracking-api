/**
 * Response thành công
 */
const successResponse = (res, data, message = "Success") => {
  return res.json({
    success: true,
    message,
    ...data,
  });
};

/**
 * Response lỗi
 */
const errorResponse = (res, statusCode, error, message) => {
  return res.status(statusCode).json({
    success: false,
    error,
    message: message || error,
  });
};

/**
 * Response lỗi validation
 */
const validationError = (res, message) => {
  return errorResponse(res, 400, "Validation Error", message);
};

/**
 * Response lỗi server
 */
const serverError = (res, error) => {
  console.error("Server Error:", error);
  return errorResponse(
    res,
    500,
    "Internal Server Error",
    error.message || "An unexpected error occurred"
  );
};

/**
 * Response lỗi không tìm thấy dữ liệu
 */
const notFoundError = (res, message = "Data not found") => {
  return errorResponse(res, 404, "Not Found", message);
};

/**
 * Response lỗi với message tùy chỉnh
 */
const customError = (res, statusCode, error, message) => {
  return errorResponse(res, statusCode, error, message);
};

module.exports = {
  successResponse,
  errorResponse,
  validationError,
  serverError,
  notFoundError,
  customError,
};

