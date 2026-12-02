import { LError } from "@lib/abpUtility"
import { notifyError } from "@lib/helper"
import { ApiResult } from "@models/ApiResult"
import { showReserveWarningModal } from "../scenes/bookingManagement/bookings/components/ReserveWarningModal"
import { notifyApiTimeout, isBudgetTimeoutTarget } from "../scenes/budget/components/ApiTimeoutModal"
import { Modal } from "antd"
import axios, { AxiosRequestConfig } from "axios"
import qs from "qs"
import AppConsts, { AppConfiguration } from "./../lib/appconst"
const { authorization } = AppConsts
// const qs = require("qs")
let isBlockedModalShown = false
declare let abp: any

/**
 * Root URL cho các API upload tài liệu: dùng REACT_APP_SOCKET_HUB
 * (AppConfiguration.socketHub), fallback về REACT_APP_APP_API_URL.
 */
export const getUploadBaseUrl = () =>
  AppConfiguration.socketHub || AppConfiguration.remoteServiceBaseUrl

const http = axios.create({
  baseURL: AppConfiguration.remoteServiceBaseUrl,
  timeout: 30000,
  paramsSerializer: function (params) {
    return qs.stringify(params, {
      encode: params.keyword?.includes("#"),
    })
  },
})

http.interceptors.request.use(
  function (config) {
    if (!config.headers) {
      config.headers = {}
    }
    if (abp.auth.getToken()) {
      config.headers.common["Authorization"] = "Bearer " + abp.auth.getToken()
    }

    config.headers.common[".AspNetCore.Culture"] = abp.utils.getCookieValue(
      "Abp.Localization.CultureName"
    )
    config.headers.common["Abp.TenantId"] = abp.multiTenancy.getTenantIdCookie()
    config.headers.common["TargetApplication"] =
      authorization.targetApplication || 1
    config.params = {
      ...(config.params || {}),
      culture: abp.utils.getCookieValue("Abp.Localization.CultureName") || "vi",
    }
    //

    return config
  },
  function (error) {
    return Promise.reject(error)
  }
)

http.interceptors.response.use(
  (response) => {
    return response
  },
  (res) => {
    console.log(res)

    // Timeout (call api time out): với các API tạo/xóa/sửa/getdata thuộc
    // module Budget, chỉ hiển thị 1 modal duy nhất "kiểm tra lại kết nối" +
    // danh sách API bị timeout, dù có nhiều API bị timeout liên tiếp.
    const isTimeout =
      res?.code === "ECONNABORTED" || /timeout/i.test(res?.message || "")
    if (isTimeout && isBudgetTimeoutTarget(res?.config?.url)) {
      notifyApiTimeout(res?.config?.url, res?.config?.method)
      return Promise.reject(res)
    }

    // status code 406: account is blocked

    if (res?.response?.status === 406) {
      if (!isBlockedModalShown) {
        isBlockedModalShown = true
        Modal.error({
          title: "Tài khoản đã bị khoá/ Your account has been locked.",
          content:
            "Tài khoản đã bị khóa. Bạn không thể tiếp tục đăng nhập. Liên hệ bộ phận hỗ trợ để biết thêm chi tiết.\nYour account has been locked. Login is no longer possible. Please contact our support team for further assistance.",

          onOk: () => {
            abp.utils.deleteCookie(
              AppConsts.authorization.encrptedAuthTokenName,
              abp.appPath
            )
            abp.utils.deleteCookie(
              AppConsts.authorization.projectId,
              abp.appPath
            )
            localStorage.clear()
            sessionStorage.clear()
            abp.auth.clearToken()
            window.location.href = "/logout"
          },
        })
      }
      return
    }
    if (res?.response?.status === 401) {
      abp.utils.deleteCookie(
        AppConsts.authorization.encrptedAuthTokenName,
        abp.appPath
      )
      abp.utils.deleteCookie(AppConsts.authorization.projectId, abp.appPath)

      localStorage.clear()
      sessionStorage.clear()
      abp.auth.clearToken()

      window.location.href = "/logout"
    }
    const errorData = res?.response?.data
    const error = errorData?.error || errorData
    if (!error) {
      // notifyError(LError("UNKNOW_ERROR"), "");
      return Promise.reject(error)
    }

    let reserveDataStr: string | null = null
    const details = error.details ?? errorData?.details
    if (details) {
      try {
        const json = typeof details === "string" ? JSON.parse(details) : details
        if (
          typeof json === "object" &&
          json !== null &&
          (json.Message ||
            (Array.isArray(json.ValidationDetails) && json.ValidationDetails.length > 0) ||
            json.IsSuccess !== undefined ||
            json.Status)
        ) {
          reserveDataStr = typeof details === "string" ? details : JSON.stringify(details)
        }
      } catch {
        // Not reserve warning json
      }
    }

    const message = error.message ?? errorData?.message
    if (!reserveDataStr && message) {
      try {
        const json = typeof message === "string" ? JSON.parse(message) : message
        if (
          typeof json === "object" &&
          json !== null &&
          (json.Message ||
            (Array.isArray(json.ValidationDetails) && json.ValidationDetails.length > 0))
        ) {
          reserveDataStr = typeof message === "string" ? message : JSON.stringify(message)
        }
      } catch {
        // Not reserve warning json
      }
    }

    if (reserveDataStr) {
      showReserveWarningModal(reserveDataStr)
    } else if (!!error.message && error.details) {
      notifyError(error.details, error.message)
    } else if (error.message) {
      notifyError(LError("REQUEST_ERROR"), error.message)
    }

    return Promise.reject(error)
  }
)

export const customAxiosInstance = <T>(
  config: AxiosRequestConfig
): Promise<ApiResult<T>> => {
  const source = axios.CancelToken.source()
  const promise = http({
    ...config,
    cancelToken: source.token,
  }).then(({ data }) => data)

  // @ts-ignore
  promise.cancel = () => {
    source.cancel("Query was cancelled")
  }

  return promise
}

export default http
