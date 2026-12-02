import http from "@services/httpService"
import { L, LNotification } from "@lib/abpUtility"
import { notifyError, notifySuccess } from "@lib/helper"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import { BookingModel } from "@models/booking/bookingModel"

class BookingService {
  public async create(body: any) {
    const res = await http.post("api/services/app/Booking/Create", body)
    const result = res.data.result
    if (result?.success === false) {
      return result
    }
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result
  }

  public async update(body: any) {
    const res = await http.put("api/services/app/Booking/Update", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async activateOrDeactivate(id: number, isActive) {
    const res = await http.post(
      "api/services/app/Booking/Active",
      { id },
      { params: { isActive } }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }

  public async bulkActive(id: number[]) {
    const res = await http.post("api/services/app/Booking/BulkActive", id)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }
  public async getBookingIdByUniqueId(uniqueId: any) {
    const res = await http.get(
      "api/services/app/Booking/GetBookingIdByUniqueId",
      {
        params: { uniqueId },
      }
    )
    return res.data.result
  }
  public async get(id: number, isViewFull?: boolean): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/Booking/Get", {
      params: { id, isViewFull },
    })
    const { result } = res.data
    return BookingModel.assign(result)
  }

  public async getOverview(): Promise<any> {
    const res = await http.get("api/services/app/Booking/GetOverview", {})
    return res.data.result
  }

  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Booking/GetAll", { params })
    return res.data.result
  }
  public async getAuditLog(id: any) {
    const res = await http.get("api/services/app/Booking/GetAuditLogs", {
      params: { id },
    })
    return res.data.result
  }
  public async getListBookingHistories(bookingId: any) {
    const res = await http.get(
      "api/services/app/Booking/GetListBookingHistories",
      {
        params: { bookingId },
      }
    )
    return res.data.result
  }
  public async updateUnitForBooking(body: any) {
    const res = await http.put(
      "api/services/app/Booking/UpdateUnitForBooking",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data.result
  }
  public async updateBookingStatus(body: any) {
    const res = await http.put(
      "api/services/app/Booking/UpdateBookingStatus",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }
  //Floor map -- stacking plan: tách ra cho nhẹ cái booking
  public async getListBookingForInqueue(params: any) {
    const res = await http.get("api/services/app/StackingPlan/GetList", {
      params,
    })
    return res.data.result
  }
  public async getListStackingPlanByTower(params: any) {
    const res = await http.get(
      "api/services/app/StackingPlan/GetListProjectStackingPlan",
      {
        params,
      }
    )
    return res.data.result
  }
  public async getUnitDetail(params: any) {
    const res = await http.get("api/services/app/StackingPlan/Get", {
      params,
    })
    return res.data.result
  }

  public async getStackingPlanOverview(params: any) {
    const res = await http.get("api/services/app/StackingPlan/GetOverview", {
      params,
    })
    return res.data.result
  }

  public async changePriorityBooking(body: any) {
    const res = await http.put(
      "api/services/app/Booking/UpdateBookingPriorityInCart",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }
  // NLG sync booking
  public async startSync(id: any) {
    const res = await http.post("api/services/app/Booking/StartSync", { id })
    notifySuccess(LNotification("SUCCESS"), LNotification("SYNC_SUCCESSFULLY"))
    return res.data
  }
  public async getLandSoftByBookingId(bookingId: any) {
    const res = await http.get(
      "api/services/app/Booking/GetLandSoftByBookingId",
      { params: { bookingId } }
    )
    return res.data.result
  }
  public async getAllBookingPrinting(
    params: any
  ): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/BookingPrinting/GetAll", {
      params,
    })
    return res.data.result
  }

  public async printAndUpload(body: any) {
    const res = await http.post(
      "api/services/app/BookingPrinting/PrintAndUpload",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  /*
  * @param params {promotionCode: string, cartId: number}
  * @returns 
  * "result": {
    "voucherCode": "4CF6CE",
    "voucherName": "Voucher 100 Triệu",
    "isUsed": true,
    "totalForBooking": 5,
    "usedForBooking": 2
  * }
  */
  public async GetVoucherInfo(params: any) {
    const res = await http.get("api/services/app/Booking/GetVoucherInfo", {
      params,
    })
    return res.data.result
  }

  /**
   * Kiểm tra chủ voucher theo từng khách trên booking (gọi sau GetVoucherInfo khi voucher còn lượt).
   * @param body {
   *   voucherCode: string,
   *   // Đúng thứ tự khách trên màn hình; {n} trong câu thông báo = vị trí trong mảng (từ 1)
   *   identityInformation: {
   *     customerId: number | null, // khách chưa lưu → null
   *     fullName: string,
   *     identityCardNumber: string, // giá trị đang nhập trên form, BE tự chuẩn hóa
   *     phoneNumber: string
   *   }[]
   * }
   * @returns {
   *   voucherCode, isValid, errorCode (VoucherValidationEnum 9–13 | null), title,
   *   ownerCustomerId, ownerName,
   *   customers: { index, customerId, fullName, result, isIdentityCardInvalid, isPhoneInvalid, message }[],
   *   messages: string[] // câu dựng sẵn theo từng khách, FE hiển thị nguyên văn
   * }
   */
  public async ValidateVoucherWithIdentityInformation(body: any) {
    const res = await http.post(
      "api/services/app/Booking/ValidateVoucherWithIdentityInformation",
      body
    )
    return res.data.result
  }

  /**
   * Manual reserve promotion budget cho booking (mục #6 trong spec).
   * Dùng khi booking đang tới lượt, isReserve = false, có CTKM budget.
   */
  public async manualReservePromotionForBooking(id: number) {
    const res = await http.post(
      "api/services/app/Booking/ManualReservePromotionForBooking",
      { id }
    )
    const result = res.data.result
    // isReserve = false → reserve thất bại, hiển thị message do server trả về.
    // Ngược lại → thông báo thành công.
    if (result?.isReserve === false) {
      notifyError(L("ERROR"), result?.reserveMessage)
    } else {
      notifySuccess(
        LNotification("SUCCESS"),
        LNotification("SAVING_SUCCESSFULLY")
      )
    }
    return result
  }
}

export default new BookingService()
