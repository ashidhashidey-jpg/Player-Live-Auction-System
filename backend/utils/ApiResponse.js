/**
 * Standardized success response envelope so every endpoint in the API
 * returns data in the same shape: { success, statusCode, message, data }
 */
class ApiResponse {
  constructor(statusCode, data = null, message = 'Success') {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }
}

module.exports = ApiResponse;
