import { CustomerUpdateModel } from "@models/customer/customerModel"
import dayjs from "dayjs"
import { pick } from "lodash"

// Whitelist field theo schema của api/services/app/Booking/Create & Booking/Update.
// Chỉ gửi đúng các field BE nhận, bỏ toàn bộ field thừa từ detailData / form.

const CALCULATION_FIELDS = [
  "id",
  "totalPromotion",
  "totalPromotionCash",
  "totalPromotionDiscountRate",
  "totalValueAfterPromotion",
  "totalValueContract",
  "maintainaceFeeRate",
  "maintainaceFee",
  "totalPriceSale",
  "priceComercial",
  "totalPriceComercial",
  "vatAmount",
  "vatRate",
]

const PROMOTION_CALCULATION_FIELDS = [...CALCULATION_FIELDS, "promotionOptionId"]

const PAYMENT_SCHEDULE_CALCULATION_FIELDS = [
  ...CALCULATION_FIELDS,
  "paymentCaseId",
  "isRound",
  "paymentCategoryId",
  "promotionOther",
]

const SCHEDULE_FIELDS = [
  "id",
  "phase",
  "days",
  "paymentOptionId",
  "paymentOptionName",
  "paymentRate",
  "paymentMethodId",
  "paymentMethodName",
  "vatRate",
  "paymentDate",
  "description",
  "paymentCaseId",
  "amount",
  "totalAmount",
  "amountVAT",
  "maintenanceFee",
  "maintenanceRate",
  "paymentCategoryId",
  "paymentCategoryName",
]

const CUSTOMER_FLAG_FIELDS = [
  "isCompanyClient",
  "isVietnamOwnerLand",
  "isSignLongContract",
  "isInContract",
]

const CUSTOMER_FIELDS = [
  "id",
  "totalContracts",
  "fromCustomerId",
  "firstName",
  "lastName",
  "fullName",
  "code",
  "customerAddresses",
  "identifierCardNumber",
  "idDateOfIssue",
  "ịdPlaceOfIssue",
  "idIssuedPlace",
  "idIssuedDate",
  "idIssuedAddress",
  "sourceId",
  "title",
  "maritalStatus",
  "carrer",
  "incomePerMonth",
  "hobby",
  "potentialChannelId",
  "customerGroups",
  "gender",
  "customerPhoneNumbers",
  "nationalityId",
  "customerType",
  "birthDate",
  "relationship",
  "contactName",
  "finacialCapacity",
  "requirement",
  "customerEmailAddresses",
  "companyName",
  "companyAddress",
  "companyBillingProvinceId",
  "companyBillingDistrictId",
  "companyBillingCountryId",
  "companyBillingAddress",
  "companyHeadQuarterProvinceId",
  "companyHeadQuarterDistrictId",
  "companyHeadQuarterCountryId",
  "companyHeadQuarterAddress",
  "position",
  "companyTaxCode",
  "commonlyUsedBankName",
  "bankNumber",
  "bankBranch",
  "bankAddress",
  "beneficiary",
  "bankName",
  "bankSwiftCode",
  "agencyMasterId",
  "consultantId",
  "note",
  "duplicatedCustomerId",
  "isCompanyClient",
  "isVietnamOwnerLand",
  "isSignLongContract",
  "avatarUniqueId",
  "uniqueId",
  "isActive",
  "avatar",
  "files",
  "creatorUser",
  "lastModifierUser",
  "creationTime",
  "lastModificationTime",
  "source",
  "consultant",
  "agencyMaster",
  "requestDetail",
]

/**
 * Promotion đã chọn → bookingBudgetPromotions, gửi theo đúng sortOrder (thứ tự kéo thả).
 * Item thiếu sortOrder giữ nguyên vị trí trong mảng.
 * sortOrder gửi tường minh (1-based, liên tục) theo FE_Integrate_Booking_Promotion_SortOrder.md;
 * BE fallback theo vị trí mảng nếu thiếu.
 */
export const buildBookingBudgetPromotions = (promotions: any[] = []) =>
  promotions
    .map((item, index) => ({ item, order: item?.sortOrder ?? index + 1 }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }, index) => ({
      budgetPromotionProgramId: item.id,
      amount: item.cashAmount ?? 0,
      sortOrder: index + 1,
      ...(item.voucherCode ? { voucherCode: item.voucherCode } : {}),
    }))

const buildPromotionCalculation = (calcResult: any, formValues: any) =>
  calcResult
    ? {
      ...pick(calcResult, PROMOTION_CALCULATION_FIELDS),
      promotionOptionId: formValues?.promotionOptionId,
    }
    : undefined

const buildPaymentScheduleCalculation = (
  calcResult: any,
  paymentSchedules: any[],
  formValues: any
) =>
  calcResult && paymentSchedules?.length
    ? {
      ...pick(calcResult, PAYMENT_SCHEDULE_CALCULATION_FIELDS),
      paymentCaseId: formValues?.paymentCaseId ?? calcResult?.paymentCaseId,
      isRound: formValues?.promotionRounding ?? true,
      promotionOther: formValues?.promotionOther ?? 0,
      schedules: paymentSchedules.map((s) => pick(s, SCHEDULE_FIELDS)),
    }
    : undefined

interface BuildBookingBodyParams {
  id?: any
  detailData: any
  formValues: any
  calcResult: any
  paymentSchedules: any[]
}

/** Field chung của Create & Update */
const buildCommonBody = ({ detailData, formValues, calcResult, paymentSchedules }: BuildBookingBodyParams) => {
  const source = { ...detailData, ...formValues }
  const promotionCalculation = buildPromotionCalculation(calcResult, formValues)
  const paymentScheduleCalculation = buildPaymentScheduleCalculation(
    calcResult,
    paymentSchedules,
    formValues
  )
  return {
    hasBankCover: source.hasBankCover,
    salesPolicyId: source.salesPolicyId,
    paymentScheduleId: source.paymentScheduleId,
    agencyMasterId: source.agencyMasterId,
    staffId: source.staffId,
    description: source.description,
    loanProgramIds: source.loanProgramIds ?? [],
    promotionProgramIds: [],
    bookingBudgetPromotions: buildBookingBudgetPromotions(formValues?.promotions ?? []),
    ...(promotionCalculation ? { promotionCalculation } : {}),
    ...(paymentScheduleCalculation ? { paymentScheduleCalculation } : {}),
  }
}

export const buildCreateBookingBody = (params: BuildBookingBodyParams) => {
  const source = { ...params.detailData, ...params.formValues }
  return {
    ...buildCommonBody(params),
    cartId: source.cartId,
    unitId: source.unitId,
    bookingDate: dayjs(source.bookingDate).startOf("days").toJSON(),
    expiredDate: dayjs(source.expiredDate).endOf("days").toJSON(),
    createCustomers: (source.createCustomers ?? []).map((cus: any) =>
      pick(cus, ["id", ...CUSTOMER_FLAG_FIELDS])
    ),
    loyaltyVoucherCode: source.loyaltyVoucherCode,
    loyaltyVoucherName: source.loyaltyVoucherName,
  }
}

export const buildUpdateBookingBody = (params: BuildBookingBodyParams) => {
  const source = { ...params.detailData, ...params.formValues }
  return {
    id: params.id,
    ...buildCommonBody(params),
    depositAmountForBooking: source.depositAmountForBooking,
    customers: (source.customers ?? []).map((cus: any) => ({
      ...pick(cus, [...CUSTOMER_FLAG_FIELDS, "isReceiveNotification"]),
      customer: cus?.customer
        ? pick(CustomerUpdateModel.assign(cus.customer), CUSTOMER_FIELDS)
        : undefined,
    })),
  }
}

export const buildBookingBody = (params: BuildBookingBodyParams) =>
  params.id ? buildUpdateBookingBody(params) : buildCreateBookingBody(params)
