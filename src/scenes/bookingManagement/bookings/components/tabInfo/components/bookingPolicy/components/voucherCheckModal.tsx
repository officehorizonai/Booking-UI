import { CloseOutlined, InfoCircleOutlined } from "@ant-design/icons"
import withRouter from "@components/Layout/Router/withRouter"
import { L, LError } from "@lib/abpUtility"
import BookingStore from "@stores/booking/bookingStore"
import Stores from "@stores/storeIdentifier"
import { Alert, Button, Card, Form, Input, Modal, Popover, message } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useRef, useState } from "react"
import "./style.less"

export type VoucherOwnerCustomer = {
  /** Id khách đã lưu; khách đang thêm mới chưa có Id → null */
  customerId?: number | string | null
  fullName?: string | null
  identityCardNumber?: string | null
  phoneNumber?: string | null
}

type Props = {
  visible: boolean
  onCancel: () => void
  cartId: any
  onOk: (voucherCode: string, voucherInfo: any) => void
  bookingStore: BookingStore
  allPromotions?: any[]
  /** Khách trên booking, đúng thứ tự màn hình, để kiểm tra chủ voucher */
  ownerCustomers?: VoucherOwnerCustomer[]
}

const VoucherCheckModal = inject(Stores.BookingStore)(
  observer(({ visible, cartId, bookingStore, onOk, onCancel, allPromotions = [], ownerCustomers = [] }: Props) => {
    const [formRef] = Form.useForm()
    const [voucherInfo, setVoucherInfo] = useState<any>(null)
    const [voucherError, setVoucherError] = useState<string | null>(null)
    // Danh sách câu lỗi chủ voucher theo từng khách (messages của ValidateVoucherWithIdentityInformation)
    const [ownerMessages, setOwnerMessages] = useState<string[]>([])
    const [hasAttemptedVoucherValidation, setHasAttemptedVoucherValidation] =
      useState(false)
    const [voucherLoading, setVoucherLoading] = useState(false)
    const [confirming, setConfirming] = useState(false)
    const validatedVoucherCodeRef = useRef<string | null>(null)
    const loyaltyVoucherCode = Form.useWatch("loyaltyVoucherCode", formRef)

    // Reset toàn bộ khi mở modal
    useEffect(() => {
      if (visible) {
        formRef.resetFields()
        setVoucherInfo(null)
        setVoucherError(null)
        setOwnerMessages([])
        setHasAttemptedVoucherValidation(false)
        validatedVoucherCodeRef.current = null
      }
    }, [visible])

    // Reset trạng thái khi user sửa code (khác với code đã validate)
    useEffect(() => {
      const code = loyaltyVoucherCode?.trim?.() ?? ""
      if (!code) {
        setVoucherInfo(null)
        setVoucherError(null)
        setOwnerMessages([])
        setHasAttemptedVoucherValidation(false)
        validatedVoucherCodeRef.current = null
        formRef.setFields([{ name: "loyaltyVoucherCode", errors: [] }])
      } else if (
        validatedVoucherCodeRef.current !== null &&
        code !== validatedVoucherCodeRef.current
      ) {
        setVoucherInfo(null)
        setVoucherError(null)
        setOwnerMessages([])
        setHasAttemptedVoucherValidation(false)
        validatedVoucherCodeRef.current = null
      }
    }, [loyaltyVoucherCode])

    const getVoucherValidateStatus = (): "error" | "success" | undefined => {
      if (!hasAttemptedVoucherValidation) return undefined
      if (voucherError) return "error"
      if (!voucherInfo) return undefined
      if (voucherInfo.isUsed) return "error"
      const hasRemaining =
        (voucherInfo.usedForBooking ?? 0) < (voucherInfo.totalForBooking ?? 0)
      return hasRemaining ? "success" : "error"
    }

    const isValid = getVoucherValidateStatus() === "success"

    const validateVoucher = async (codeOverride?: string) => {
      const code = (codeOverride ?? loyaltyVoucherCode)?.trim?.()
      setHasAttemptedVoucherValidation(true)
      setVoucherError(null)
      setOwnerMessages([])
      if (!code) {
        setVoucherError(L("BOOKING_DETAIL_VOUCHER_ENTER_CODE"))
        return
      }
      if (!cartId) {
        setVoucherError(L("BOOKING_DETAIL_VOUCHER_SELECT_SALE_POLICY"))
        return
      }
      setVoucherLoading(true)
      try {
        // B1: Lấy thông tin voucher. Không tồn tại / đã dùng / hết lượt → báo lỗi gốc,
        // không cần hỏi chủ voucher bên Living.
        const result = await bookingStore.getVoucherInfo({
          promotionCode: code,
          cartId,
        })
        if (!result) {
          setVoucherError(L("BOOKING_DETAIL_VOUCHER_NOT_FOUND"))
          setVoucherInfo(null)
          validatedVoucherCodeRef.current = null
          return
        }
        if (result.isUsed) {
          setVoucherError(L("BOOKING_DETAIL_VOUCHER_ALREADY_USED"))
          setVoucherInfo(result)
          validatedVoucherCodeRef.current = code
          return
        }
        const hasRemaining =
          (result.usedForBooking ?? 0) < (result.totalForBooking ?? 0)
        if (!hasRemaining) {
          // Hiển thị tên voucher + (đã dùng/tổng) màu đỏ, không có nút Xác nhận
          setVoucherInfo(result)
          validatedVoucherCodeRef.current = code
          return
        }

        // B2: Voucher còn lượt → kiểm tra chủ voucher theo từng khách trên booking.
        const ownerResult =
          await bookingStore.validateVoucherWithIdentityInformation({
            voucherCode: code,
            identityInformation: ownerCustomers,
          })
        // BE cũ trả { identityCardNumber, phoneNumber } | null → vẫn đọc được khi deploy lệch.
        const isOwnerValid =
          typeof ownerResult?.isValid === "boolean"
            ? ownerResult.isValid
            : !!ownerResult?.identityCardNumber?.trim?.() ||
              !!ownerResult?.phoneNumber?.trim?.()
        if (!isOwnerValid) {
          setVoucherError(
            ownerResult?.title || L("BOOKING_DETAIL_VOUCHER_IDENTITY_NOT_VALID")
          )
          setOwnerMessages(
            Array.isArray(ownerResult?.messages) ? ownerResult.messages : []
          )
          setVoucherInfo(null)
          // Giữ mã đã kiểm tra để khi user sửa mã thì reset lỗi + Alert
          validatedVoucherCodeRef.current = code
          return
        }

        setVoucherInfo(result)
        validatedVoucherCodeRef.current = code
      } catch {
        setVoucherInfo(null)
        validatedVoucherCodeRef.current = null
      } finally {
        setVoucherLoading(false)
      }
    }

    const handleVoucherPaste = (e: React.ClipboardEvent) => {
      const pastedText = e.clipboardData?.getData?.("text")?.trim?.() ?? ""
      if (!pastedText) return
      e.preventDefault()
      setVoucherInfo(null)
      setVoucherError(null)
      setOwnerMessages([])
      setHasAttemptedVoucherValidation(false)
      validatedVoucherCodeRef.current = null
      formRef.setFieldValue("loyaltyVoucherCode", pastedText)
      formRef.setFields([{ name: "loyaltyVoucherCode", errors: [] }])
      setTimeout(() => validateVoucher(pastedText), 0)
    }

    const getVoucherHelp = () => {
      if (!hasAttemptedVoucherValidation) return undefined
      if (voucherInfo) return undefined
      // Lỗi chủ voucher đã hiện trong Alert bên dưới → không lặp lại dưới input
      if (ownerMessages.length > 0) return undefined
      if (voucherError) return voucherError
      return undefined
    }

    const renderVoucherInfoBelowInput = () => {
      if (!voucherInfo) return null
      const {
        voucherName,
        usedForBooking = 0,
        totalForBooking = 0,
        isUsed,
      } = voucherInfo
      const hasRemaining = usedForBooking < totalForBooking
      const isError = isUsed || !hasRemaining || voucherError
      const textColorClass = isError ? "text-danger" : "text-success"
      const displayText = isUsed
        ? `${voucherName || voucherInfo.voucherCode} - ${L(
          "BOOKING_DETAIL_VOUCHER_ALREADY_USED"
        )}`
        : `${voucherName || voucherInfo.voucherCode} - ${L(
          "BOOKING_DETAIL_VOUCHER_USED_TOTAL"
        )} (${usedForBooking}/${totalForBooking})`
      return (
        <div className={`${textColorClass} font-medium`}>{displayText}</div>
      )
    }

    const renderVoucherPopoverContent = () => {
      if (!voucherInfo) return null
      const { voucherCode, voucherName, usedForBooking, totalForBooking } =
        voucherInfo
      return (
        <div className="min-w-[200px]">
          <div>
            <strong>{L("BOOKING_DETAIL_VOUCHER_CODE")}:</strong> {voucherCode}
          </div>
          {voucherName && (
            <div>
              <strong>{L("BOOKING_DETAIL_VOUCHER_NAME")}:</strong> {voucherName}
            </div>
          )}
          <div>
            <strong>{L("BOOKING_DETAIL_VOUCHER_USED_TOTAL")}:</strong>{" "}
            {usedForBooking}/{totalForBooking}
          </div>
        </div>
      )
    }

    const handleConfirm = async () => {
      if (!isValid) return

      // Kiểm tra voucher code trùng với bất kỳ promotion nào (kể cả chưa được chọn) đã có voucherCode
      const code = loyaltyVoucherCode?.trim?.()
      const duplicated = allPromotions.find(
        (p: any) => p.voucherCode && p.voucherCode === code
      )
      if (duplicated) {
        message.warning(L("VOUCHER_ALREADY_APPLIED_TO_ANOTHER_PROMOTION_{0}", duplicated.programName ?? duplicated.name ?? code))
        return
      }

      setConfirming(true)
      try {
        await onOk(loyaltyVoucherCode?.trim?.(), voucherInfo)
      } finally {
        setConfirming(false)
      }
    }

    const handleClose = () => {
      formRef.resetFields()
      onCancel()
    }

    return (
      <Modal
        open={visible}
        onCancel={handleClose}
        title={L("BOOKING_DETAIL_VOUCHER_VERIFY_TITLE")}
        footer={null}
        closeIcon={<CloseOutlined />}
        destroyOnClose
        maskClosable={false}
        className="voucher-check-modal"
        width={480}
        style={{ top: 120 }}
      >
        <Card>
          <Form form={formRef} layout="vertical">
            {/* Input row: voucher code + check button */}
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <Form.Item
                name="loyaltyVoucherCode"
                style={{ flex: 1, marginBottom: 0 }}
                help={getVoucherHelp()}
                validateStatus={getVoucherValidateStatus()}
                validateTrigger="onSubmit"
                extra={renderVoucherInfoBelowInput()}
                rules={[
                  {
                    max: 10,
                    message: LError("MAX_FIELD_LENGTH_{0}", 10),
                  },
                  {
                    validator: (_, value) => {
                      if (!value?.trim?.()) return Promise.resolve()
                      if (
                        voucherInfo?.isUsed ||
                        (voucherInfo &&
                          (voucherInfo.usedForBooking ?? 0) >=
                          (voucherInfo.totalForBooking ?? 0))
                      )
                        return Promise.reject()
                      if (voucherError && !voucherInfo) return Promise.reject()
                      if (!voucherInfo)
                        return Promise.reject(
                          new Error(L("BOOKING_DETAIL_VOUCHER_PLEASE_VALIDATE"))
                        )
                      const hasRemaining =
                        (voucherInfo.usedForBooking ?? 0) <
                        (voucherInfo.totalForBooking ?? 0)
                      if (!hasRemaining) return Promise.reject()
                      return Promise.resolve()
                    },
                  },
                ]}
              >
                <Input
                  maxLength={10}
                  placeholder={L("BOOKING_DETAIL_VOUCHER_PLACEHOLDER")}
                  onPaste={handleVoucherPaste}
                  status={
                    getVoucherValidateStatus() === "error" ? "error" : undefined
                  }
                  suffix={
                    voucherInfo ? (
                      <Popover
                        content={renderVoucherPopoverContent()}
                        title={L("BOOKING_DETAIL_VOUCHER_INFO")}
                        trigger="click"
                      >
                        <InfoCircleOutlined
                          style={{
                            color: "rgba(0,0,0,.45)",
                            cursor: "pointer",
                          }}
                        />
                      </Popover>
                    ) : undefined
                  }
                />
              </Form.Item>

              <Button
                type="primary"
                loading={voucherLoading}
                onClick={() => validateVoucher()}
                style={{
                  backgroundColor: "#b32424",
                  borderColor: "#b32424",
                  whiteSpace: "nowrap",
                  marginTop: 0,
                }}
              >
                {L("BOOKING_DETAIL_VOUCHER_BTN_CHECK")}
              </Button>
            </div>

            {/* Lỗi chủ voucher theo từng khách: tiêu đề = title, nội dung = messages (BE dựng sẵn câu) */}
            {ownerMessages.length > 0 && (
              <Alert
                type="error"
                showIcon
                className="voucher-owner-alert"
                message={voucherError}
                description={
                  <ul>
                    {ownerMessages.map((msg, idx) => (
                      <li key={idx}>{msg}</li>
                    ))}
                  </ul>
                }
              />
            )}

            {/* Hidden field for voucher name */}
            <Form.Item name="loyaltyVoucherName" hidden>
              <Input />
            </Form.Item>

            {/* Confirm button — only when valid */}
            {isValid && (
              <Button
                loading={confirming}
                onClick={handleConfirm}
                style={{
                  marginTop: 12,
                  width: "100%",
                  backgroundColor: "#b32424",
                  borderColor: "#b32424",
                  color: "#fff",
                }}
              >
                {L("BOOKING_DETAIL_VOUCHER_BTN_CONFIRM")}
              </Button>
            )}
          </Form>
        </Card>
      </Modal>
    )
  })
)

export default withRouter(VoucherCheckModal)
