export interface ApiError {
  code: number
  message: string
  details: string | null
  validationErrors: any[] | null
}

export class ApiResult<T> {
  public result: T
  public targetUrl: string | null
  public success: boolean
  public error: ApiError | null
  public unAuthorizedRequest: boolean
  public __abp: boolean

  constructor(
    result: T,
    targetUrl: string | null = null,
    success: boolean = true,
    error: ApiError | null = null,
    unAuthorizedRequest: boolean = false,
    __abp: boolean = true
  ) {
    this.result = result
    this.targetUrl = targetUrl
    this.success = success
    this.error = error
    this.unAuthorizedRequest = unAuthorizedRequest
    this.__abp = __abp
  }

  getResult(): T {
    if (!this.success) {
      throw new Error(this.error?.message || "API call failed")
    }

    if (this.unAuthorizedRequest) {
      throw new Error("Unauthorized request")
    }

    return this.result
  }

  isSuccess(): boolean {
    return this.success && !this.unAuthorizedRequest
  }

  static success<T>(result: T): ApiResult<T> {
    return new ApiResult(result, null, true, null, false, true)
  }

  static error<T>(error: string | ApiError): ApiResult<T> {
    const errorObj: ApiError =
      typeof error === "string"
        ? { code: 0, message: error, details: null, validationErrors: null }
        : error
    return new ApiResult(null as T, null, false, errorObj, false, true)
  }

  static unauthorized<T>(): ApiResult<T> {
    const errorObj: ApiError = {
      code: 401,
      message: "Unauthorized",
      details: null,
      validationErrors: null,
    }
    return new ApiResult(null as T, null, false, errorObj, true, true)
  }

  static fromResponse<T>(response: any): ApiResult<T> {
    if (!response.data || typeof response.data !== "object") {
      return ApiResult.error<T>("Invalid API response format")
    }

    let errorObj: ApiError | null = null
    if (response.data.error) {
      if (typeof response.data.error === "string") {
        errorObj = {
          code: 0,
          message: response.data.error,
          details: null,
          validationErrors: null,
        }
      } else if (typeof response.data.error === "object") {
        errorObj = {
          code: response.error.code || 0,
          message: response.error.message || "Unknown error",
          details: response.error.details || null,
          validationErrors: response.error.validationErrors || null,
        }
      }
    }

    return new ApiResult<T>(
      response.data.result,
      response.data.targetUrl || null,
      response.data.success !== false,
      errorObj,
      response.data.unAuthorizedRequest || false,
      response.data.__abp !== false
    )
  }
}
