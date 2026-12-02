import { L } from "@lib/abpUtility"
import { AccountTypeEnum, BookingStatusEnum, VoucherValidationEnum } from "@lib/enum"
import { notifyError } from "@lib/helper"
import agencyMasterService from "@services/agencyMaster/agencyMasterService"
import BookingStore from "@stores/booking/bookingStore"
import { Button, Modal } from "antd"
import { MutableRefObject } from "react"
import { buildBookingBody } from "./bookingPayload"
import {
  findClosedPromotionDeviations,
  renderClosedBudgetWarning,
} from "./closedPromotionWarning"

// ─── Types ────────────────────────────────────────────────────────────────────

export interface QuoteData {
  calcResult: any
  paymentSchedules: any[]
  /** Response GetApplicablePromotions mới nhất (từ BookingPolicy) */
  applicablePromotions?: any[]
}

export interface UseBookingDetailParams {
  /** ID booking đang mở (undefined / falsy = tạo mới) */
  bookingId: any
  /** cartId / unitId khi tạo từ floormap */
  cartId: any
  unitId: any
  bookingStore: BookingStore
  formRef: any
  quoteDataRef: MutableRefObject<QuoteData>
  /** Guard đồng bộ chống double-submit */
  savingRef: MutableRefObject<boolean>
  userInfo: any
  tabKeyBookingInfo: string
  /** Lưu danh sách ID khuyến mãi bị un-check từ ReserveWarningModal */
  untickedInvalidIdsRef?: MutableRefObject<string[]>
  /** Cờ theo dõi người dùng / hệ thống đã chỉnh sửa form */
  userEditedRef?: MutableRefObject<boolean>
  /** Callbacks từ component */
  onOk: () => Promise<void>
  onCancel: () => void
  handleClose: () => void
  setIsEdit: (v: boolean) => void
  setTabActiveKey: (key: string) => void
  setFormErrorTrigger: (fn: (prev: number) => number) => void
  /** Được gọi khi response có isReserve = false và reserveMessage có giá trị */
  onReserveWarning?: (message: string) => void
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getVoucherValidationKey(code: VoucherValidationEnum): string {
  const map: Record<number, string> = {
    [VoucherValidationEnum.VoucherIsUsed]: "VOUCHER_VALIDATION_VOUCHER_IS_USED",
    [VoucherValidationEnum.VoucherIsExpired]: "VOUCHER_VALIDATION_VOUCHER_IS_EXPIRED",
    [VoucherValidationEnum.VoucherIsNotFound]: "VOUCHER_VALIDATION_VOUCHER_IS_NOT_FOUND",
    [VoucherValidationEnum.VoucherIsOutLimit]: "VOUCHER_VALIDATION_VOUCHER_IS_OUT_LIMIT",
    [VoucherValidationEnum.InternalError]: "VOUCHER_VALIDATION_INTERNAL_ERROR",
    [VoucherValidationEnum.VoucherCannotUseForBooking]:
      "VOUCHER_VALIDATION_VOUCHER_CANNOT_USE_FOR_BOOKING",
    [VoucherValidationEnum.MissingIdInfomation]: "VOUCHER_VALIDATION_MISSING_ID_INFOMATION",
    [VoucherValidationEnum.ApplyVoucherFailed]: "VOUCHER_VALIDATION_APPLY_VOUCHER_FAILED",
    [VoucherValidationEnum.OwnerNotInBooking]: "VOUCHER_VALIDATION_OWNER_NOT_IN_BOOKING",
    [VoucherValidationEnum.OwnerInfoMismatch]: "VOUCHER_VALIDATION_OWNER_INFO_MISMATCH",
    [VoucherValidationEnum.OwnerInfoMissing]: "VOUCHER_VALIDATION_OWNER_INFO_MISSING",
    [VoucherValidationEnum.VoucherOwnersDiffer]: "VOUCHER_VALIDATION_VOUCHER_OWNERS_DIFFER",
    [VoucherValidationEnum.OwnerNotEkyc]: "VOUCHER_VALIDATION_OWNER_NOT_EKYC",
  }
  return map[code] ?? "VOUCHER_VALIDATION_INTERNAL_ERROR"
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useBookingDetail(p: UseBookingDetailParams): {
  getDetail: (id?: number, isViewFull?: boolean) => Promise<void>
  handleSave: (id?: any) => Promise<void>
  getCurrentInfo: () => Promise<void>
} {
  // ── getCurrentInfo ──────────────────────────────────────────────────────────
  const getCurrentInfo = async () => {
    if (p.userInfo?.ouCode === AccountTypeEnum.AGENCY) {
      const res = await agencyMasterService.getCurrent()
      p.formRef.setFieldsValue({
        agencyMasterId: res?.id,
        staffId: res?.userId,
      })
    }
  }

  // ── getDetail ───────────────────────────────────────────────────────────────
  const getDetail = async (id?: number, isViewFull?: boolean) => {
    if (!id) {
      await p.bookingStore.newBooking()
      p.formRef.resetFields()
      if (!p.bookingId && p.cartId && p.unitId) {
        p.formRef.setFieldsValue({ cartId: p.cartId, unitId: p.unitId })
      }
      await getCurrentInfo()
      p.setIsEdit(true)
    } else {
      try {
        await p.bookingStore.get(id, isViewFull)
        await p.bookingStore.getAuditLog(id)

        const data = p.bookingStore.detailData

        // Map budgetPromotionPrograms → form field "promotions"
        // (giữ đúng thứ tự đã lưu theo sortOrder nếu BE trả về)
        let promotions = (data?.budgetPromotionPrograms ?? [])
          .map((item: any, index: number) => ({ item, order: item?.sortOrder ?? index + 1 }))
          .sort((a: any, b: any) => a.order - b.order)
          .map(({ item }: any, index: number) => ({
            id: item.budgetPromotionProgramId,
            sortOrder: index + 1,
            cashAmount: item.amount ?? item.cashAmount,
            discountRate: item.discountRate,
            voucherCode: item.voucherCode ?? null,
            programName: item.programName,
            promotionTypeId: item.promotionTypeId,
            promotionTypeName: item.promotionTypeName,
            giftName: item.giftName,
          }))

        // Nếu đã un-check các khuyến mãi không hợp lệ (qua ReserveWarningModal)
        // hoặc người dùng đã chỉnh sửa promotions, giữ trạng thái un-check / chỉnh sửa
        const untickedIds = p.untickedInvalidIdsRef?.current ?? []
        const currentPromotions = p.formRef.getFieldValue("promotions")

        if (p.userEditedRef?.current && Array.isArray(currentPromotions)) {
          promotions = currentPromotions.filter((item: any) => {
            const itemId = String(
              item.id ?? item.promotionProgramId ?? item.budgetPromotionProgramId ?? item.PromotionProgramId ?? ""
            )
            return !untickedIds.includes(itemId)
          })
        } else if (untickedIds.length > 0) {
          promotions = promotions.filter((item: any) => {
            const itemId = String(
              item.id ?? item.promotionProgramId ?? item.budgetPromotionProgramId ?? item.PromotionProgramId ?? ""
            )
            return !untickedIds.includes(itemId)
          })
        }

        // paymentCaseId ← snapshot (ưu tiên) → paymentCaseId → paymentScheduleId
        const paymentCaseId =
          data?.paymentScheduleCalculation?.paymentCaseId ??
          data?.paymentCaseId ??
          data?.paymentScheduleId ??
          null

        // promotionRounding ← isRound từ snapshot
        const promotionRounding = data?.paymentScheduleCalculation?.isRound ?? true

        // promotionOther & promotionOptionId từ snapshot
        const promotionOther = data?.paymentScheduleCalculation?.promotionOther ?? 0
        const promotionOptionId = data?.promotionCalculation?.promotionOptionId ?? null

        p.formRef.setFieldsValue({
          ...data,
          promotions,
          paymentCaseId,
          promotionRounding,
          promotionOther,
          promotionOptionId,
        })

        // isReserve = false + có reserveMessage + đang ở trạng thái chờ cập nhật
        // (UNC đặt cọc / UNC mua / phiếu cọc) → hiển thị modal thông báo
        const reserveMessage = data?.reserveMessage
        const isWaitingForUpdateStatus = [
          BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP,
          BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC,
          BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC,
        ].includes(data?.statusId)
        if (
          isWaitingForUpdateStatus &&
          data?.isReserve === false &&
          typeof reserveMessage === "string" &&
          reserveMessage.trim().length > 0
        ) {
          p.onReserveWarning?.(reserveMessage)
        }
      } catch {
        p.onCancel()
      }
    }

    p.setTabActiveKey(p.tabKeyBookingInfo)
  }

  // ── handleSave ──────────────────────────────────────────────────────────────
  const handleSave = async (id?: any) => {
    // Guard đồng bộ: chặn ngay lập tức nếu đang trong 1 lần save (nhấn nhanh nhiều lần).
    // Không dựa vào bookingStore.isLoading vì cờ đó chỉ bật muộn (bên trong createOrUpdate),
    // để lại 1 khoảng async gap cho phép double-submit.
    if (p.savingRef.current) return
    p.savingRef.current = true
    try {
      await p.formRef
        .validateFields()
        .then(async (formValues: any) => {
          const { calcResult, paymentSchedules, applicablePromotions } = p.quoteDataRef.current

          // ── CTKM đã đóng bị lệch số tiền → cảnh báo & không cho lưu ─────────
          // Chỉ xét ở MH Edit: item trong detail.budgetPromotionPrograms mà không
          // còn trong GetApplicablePromotions, số tiền hiện tại > 0 và khác số đã lưu.
          if (id) {
            const deviations = findClosedPromotionDeviations(
              p.bookingStore.detailData?.budgetPromotionPrograms,
              applicablePromotions,
              formValues?.promotions
            )
            if (deviations.length > 0) {
              Modal.warning({
                icon: null,
                width: 600,
                title: (
                  <h3 className="my-0 font-medium text-center text-primary">
                    {L("BOOKING_PROMOTION_CLOSED_BUDGET_CHANGED_TITLE")}
                  </h3>
                ),
                content: (
                  <div className="my-2">
                    {deviations.map((d) => (
                      <p className="my-2" key={d.id}>
                        {renderClosedBudgetWarning(d.programName)}
                      </p>
                    ))}
                  </div>
                ),
                okText: L("BTN_BACK"),
              })
              p.setFormErrorTrigger((prev) => prev + 1)
              return
            }
          }

          // Chỉ gửi đúng field theo schema Create / Update (xem bookingPayload.ts)
          const body: any = buildBookingBody({
            id,
            detailData: p.bookingStore.detailData,
            formValues,
            calcResult,
            paymentSchedules,
          })

          const voucherCode = formValues?.loyaltyVoucherCode?.trim?.()
          const customers = id ? formValues?.customers : formValues?.createCustomers
          const hasNoCustomer = !customers || customers.length === 0

          // ── Voucher: không có khách hàng ────────────────────────────────────
          if (voucherCode) {
            const cartId = formValues?.cartId
            if (!cartId) {
              notifyError(L("ERROR"), L("BOOKING_DETAIL_VOUCHER_SELECT_SALE_POLICY"))
              p.setFormErrorTrigger((prev) => prev + 1)
              return
            }

            if (hasNoCustomer) {
              Modal.confirm({
                icon: null,
                width: 560,
                title: (
                  <h3 className="my-0 font-medium text-center text-primary">
                    {L("VOUCHER_VALIDATION_VOUCHER_CANNOT_USE_FOR_BOOKING")}
                  </h3>
                ),
                content: (
                  <div className="my-2 text-center">
                    <p className="my-2">{L("VOUCHER_VALIDATION_NO_CUSTOMER")}</p>
                  </div>
                ),
                okText: L("BTN_CONTINUE_CREATE_BOOKING"),
                cancelText: L("BTN_BACK"),
                onOk: async () => {
                  const { loyaltyVoucherCode: _c, loyaltyVoucherName: _n, ...bodyWithout } = body
                  const retryResult = await p.bookingStore.createOrUpdate({
                    ...bodyWithout,
                    skipVoucher: true,
                  })
                  if (retryResult?.success === false) {
                    p.setFormErrorTrigger((prev) => prev + 1)
                    return
                  }
                  await p.onOk()
                  p.setIsEdit(false)
                  p.formRef.setFieldsValue({ ...p.bookingStore.detailData })
                  p.handleClose()
                },
                onCancel: () => p.setFormErrorTrigger((prev) => prev + 1),
              })
              return
            }

            // ── Voucher: verify ────────────────────────────────────────────────
            try {
              const voucherResult = await p.bookingStore.getVoucherInfo({
                promotionCode: voucherCode,
                cartId,
              })
              if (!voucherResult) {
                notifyError(L("ERROR"), L("BOOKING_DETAIL_VOUCHER_NOT_FOUND"))
                p.setFormErrorTrigger((prev) => prev + 1)
                return
              }
              if (voucherResult.isTrue) {
                notifyError(L("ERROR"), L("BOOKING_DETAIL_VOUCHER_ALREADY_USED"))
                p.setFormErrorTrigger((prev) => prev + 1)
                return
              }
              const hasRemaining =
                (voucherResult.usedForBooking ?? 0) < (voucherResult.totalForBooking ?? 0)
              if (!hasRemaining) {
                notifyError(L("ERROR"), L("BOOKING_DETAIL_VOUCHER_EXPIRED"))
                p.setFormErrorTrigger((prev) => prev + 1)
                return
              }
              if (!body.loyaltyVoucherName && voucherResult.voucherName) {
                body.loyaltyVoucherName = voucherResult.voucherName
              }
            } catch {
              notifyError(L("ERROR"), L("BOOKING_DETAIL_VOUCHER_NOT_FOUND"))
              p.setFormErrorTrigger((prev) => prev + 1)
              return
            }
          }

          // ── Gọi API create / update ──────────────────────────────────────────
          const createResult = await p.bookingStore.createOrUpdate(body)

          // Có khách nhưng voucher không khớp
          if (!id && createResult?.success === true && createResult?.customerName != null) {
            Modal.confirm({
              icon: null,
              width: 560,
              title: (
                <h3 className="my-0 font-medium text-center text-primary">
                  {L("VOUCHER_VALIDATION_APPLY_VOUCHER_FAILED")}
                </h3>
              ),
              content: (
                <div className="my-2 text-center">
                  <p className="my-2">
                    {L("VOUCHER_VALIDATION_APPLY_VOUCHER_FAILED_CUSTOMER_CONTENT1")}
                  </p>
                  <p className="my-2">
                    {L("VOUCHER_VALIDATION_APPLY_VOUCHER_FAILED_CUSTOMER_CONTENT2")}{" "}
                    <span className="text-primary">{createResult?.customerName}</span>
                  </p>
                  <p className="my-2">
                    {L("VOUCHER_VALIDATION_APPLY_VOUCHER_FAILED_CUSTOMER_CONTENT3")}
                  </p>
                </div>
              ),
              okText: (
                <div className="flex justify-content-center">
                  <Button
                    type="primary"
                    onClick={() => {
                      Modal.destroyAll()
                      p.handleClose()
                    }}
                  >
                    {L("BTN_BACK")}
                  </Button>
                </div>
              ),
              cancelButtonProps: { style: { display: "none" } },
            })
            p.setFormErrorTrigger((prev) => prev + 1)
            return
          }

          // Lỗi chủ voucher theo từng khách (mã 9–13): BE trả sẵn title + messages
          const ownerValidation = createResult?.voucherOwnerValidation
          const ownerMessages: string[] = Array.isArray(ownerValidation?.messages)
            ? ownerValidation.messages
            : []
          if (
            !id &&
            createResult?.success === false &&
            (ownerValidation?.title || ownerMessages.length > 0)
          ) {
            Modal.confirm({
              icon: null,
              width: 680,
              title: (
                <h3 className="my-0 font-medium text-center text-primary">
                  {ownerValidation?.title ||
                    L(getVoucherValidationKey(createResult?.messageErrorCode))}
                </h3>
              ),
              content:
                ownerMessages.length > 0 ? (
                  <ul className="my-2" style={{ paddingLeft: 18 }}>
                    {ownerMessages.map((msg, idx) => (
                      <li className="my-1" key={idx}>
                        {msg}
                      </li>
                    ))}
                  </ul>
                ) : null,
              okText: L("BTN_CONFIRM"),
              cancelButtonProps: { style: { display: "none" } },
            })
            p.setFormErrorTrigger((prev) => prev + 1)
            return
          }

          // Lỗi voucher có mã cụ thể
          if (!id && createResult?.success === false && createResult?.messageErrorCode != null) {
            if (createResult.messageErrorCode === VoucherValidationEnum.MissingIdInfomation) {
              Modal.confirm({
                icon: null,
                width: 680,
                title: (
                  <h3 className="my-0 font-medium text-center text-primary">
                    {L("VOUCHER_VALIDATION_MISSING_ID_INFOMATION")}
                  </h3>
                ),
                content: (
                  <div className="my-2 text-center">
                    <p className="my-2">
                      {L("VOUCHER_VALIDATION_MISSING_ID_INFOMATION_CONTENT1")}
                    </p>
                    <p className="my-2">
                      {L("VOUCHER_VALIDATION_MISSING_ID_INFOMATION_CONTENT2")}
                    </p>
                  </div>
                ),
                okText: L("BTN_SKIP_VOUCHER_AND_CONTINUE"),
                cancelText: L("BTN_BACK_TO_UPDATE_CCCD"),
                onOk: async () => {
                  const { loyaltyVoucherCode: _c, loyaltyVoucherName: _n, ...bodyWithout } = body
                  const retryResult = await p.bookingStore.createOrUpdate({
                    ...bodyWithout,
                    skipVoucher: true,
                  })
                  if (retryResult?.success === false) {
                    p.setFormErrorTrigger((prev) => prev + 1)
                    return
                  }
                  await p.onOk()
                  p.setIsEdit(false)
                  p.formRef.setFieldsValue({ ...p.bookingStore.detailData })
                  p.handleClose()
                },
                onCancel: () => p.setFormErrorTrigger((prev) => prev + 1),
              })
              return
            }

            Modal.confirm({
              icon: null,
              width: 560,
              title: (
                <h3 className="my-0 font-medium text-center text-primary">
                  {L(getVoucherValidationKey(createResult.messageErrorCode))}
                </h3>
              ),
              content: (
                <p className="my-2">
                  {L(getVoucherValidationKey(createResult.messageErrorCode) + "_CONTENT")}
                </p>
              ),
              okText: L("BTN_CONFIRM"),
              cancelButtonProps: { style: { display: "none" } },
            })
            p.setFormErrorTrigger((prev) => prev + 1)
            return
          }

          // ── Thành công ────────────────────────────────────────────────────────
          await p.onOk()
          p.setIsEdit(false)
          if (id) {
            // isViewFull=true để API trả về SĐT/CCCD thật (không mask)
            // sau khi save, giữ nguyên trạng thái hiển thị đầy đủ như khi user bấm Edit
            await p.bookingStore.get(id, true)
          }
          p.formRef.setFieldsValue({ ...p.bookingStore.detailData })
          if (!id) {
            p.handleClose()
          }
        })
        .catch(() => {
          p.setFormErrorTrigger((prev) => prev + 1)
        })
    } finally {
      p.savingRef.current = false
    }
  }

  return { getDetail, handleSave, getCurrentInfo }
}
