import { AddressTypeEnum } from "@lib/enum"
import { CustomerModel } from "@models/customer/customerModel"
import dayjs from "dayjs"

export class BookingModel {
  id: any
  customers?: any[]
  constructor() {
    this.id = undefined
    this.customers = []
  }

  public static assign(obj) {
    if (!obj) return undefined

    const newObj = Object.assign(new BookingModel(), obj)

    newObj.bookingDate = obj.bookingDate ? dayjs(obj.bookingDate) : null
    newObj.expiredDate = obj.expiredDate ? dayjs(obj.expiredDate) : null

    // Ưu tiên lấy paymentCaseId từ paymentScheduleCalculation (snapshot mới nhất),
    // fallback về paymentCaseId hoặc paymentScheduleId nếu chưa có snapshot
    newObj.paymentCaseId =
      obj.paymentScheduleCalculation?.paymentCaseId ??
      obj.paymentCaseId ??
      obj.paymentScheduleId ??
      null

    // Map isRound → promotionRounding để gắn vào form field
    newObj.promotionRounding =
      obj.paymentScheduleCalculation?.isRound ?? obj.promotionRounding ?? true

    // promotionOther từ snapshot
    newObj.promotionOther =
      obj.paymentScheduleCalculation?.promotionOther ?? obj.promotionOther ?? 0

    // promotionOptionId từ snapshot
    newObj.promotionOptionId =
      obj.promotionCalculation?.promotionOptionId ?? obj.promotionOptionId ?? null

    // Giữ nguyên snapshot để BookingPolicy dùng trực tiếp
    newObj.promotionCalculation = obj.promotionCalculation ?? null
    newObj.paymentScheduleCalculation = obj.paymentScheduleCalculation ?? null
    newObj.budgetPromotionPrograms = obj.budgetPromotionPrograms ?? []

    newObj.customers = obj.customers?.map((item) => {
      return { ...item, customer: CustomerModel.assign(item.customer) }
    })

    return newObj
  }

  public static assigns<T>(objs) {
    const results: any[] = []
    objs?.forEach((item) => results.push(this.assign(item)))
    return results
  }
}

export class BookingUpdateModel {
  id: any
  constructor() {
    this.id = undefined
  }

  public static assign(obj) {
    if (!obj) return undefined

    const newObj = Object.assign(new BookingUpdateModel(), obj)

    newObj.customers = obj.customers.map((item) => {
      return {
        ...item,
        customerAddresses: [
          { addressType: AddressTypeEnum.CURRENT, ...obj.currentAddress },
          { addressType: AddressTypeEnum.PERMANENT, ...obj.permanentAddress },
        ],
      }
    })

    return newObj
  }

  public static assigns<T>(objs) {
    const results: any[] = []
    objs?.forEach((item) => results.push(this.assign(item)))
    return results
  }
}
