export class ApiError extends Error {
  public statusCode: number
  public code: string
  public fieldErrors?: Record<string, string>

  constructor(statusCode: number, message: string, code = 'ERROR', fieldErrors?: Record<string, string>) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.fieldErrors = fieldErrors
    Object.setPrototypeOf(this, new.target.prototype)
  }

  static badRequest(message: string, code = 'BAD_REQUEST', fieldErrors?: Record<string, string>) {
    return new ApiError(400, message, code, fieldErrors)
  }

  static unauthorized(message = 'Unauthorized', code = 'UNAUTHORIZED') {
    return new ApiError(401, message, code)
  }

  static forbidden(message = 'Forbidden', code = 'FORBIDDEN') {
    return new ApiError(403, message, code)
  }

  static notFound(message = 'Resource not found', code = 'NOT_FOUND') {
    return new ApiError(404, message, code)
  }

  static conflict(message: string, code = 'CONFLICT') {
    return new ApiError(409, message, code)
  }

  static unprocessable(message: string, fieldErrors?: Record<string, string>) {
    return new ApiError(422, message, 'VALIDATION_ERROR', fieldErrors)
  }

  static internal(message = 'Internal server error') {
    return new ApiError(500, message, 'INTERNAL_SERVER_ERROR')
  }
}