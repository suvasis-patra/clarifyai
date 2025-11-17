class ApiError extends Error {
  statusCode: number;
  success: boolean;

  constructor(statusCode: number, message = "Something went wrong") {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export { ApiError };
