export const customResponse = (res, message, statusCode = 200, data = null) => {
  return res.status(statusCode).json({
    success: statusCode < 400,
    message,
    status_code: statusCode,
    data,
  });
};