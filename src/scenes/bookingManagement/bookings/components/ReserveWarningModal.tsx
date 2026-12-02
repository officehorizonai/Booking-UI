import { ExclamationCircleFilled } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { Alert, Button, Modal, Tag } from "antd"

export interface ValidationDetail {
  PromotionProgramId?: string
  ProgramName?: string
  IsValid?: boolean
  ErrorMessage?: string
}

export interface ReserveWarningData {
  UniqueId?: string
  Actions?: any[]
  Unchanged?: any[]
  TotalReserved?: number
  TotalReleased?: number
  NetChange?: number
  Status?: string
  Message?: string
  IsSuccess?: boolean
  ValidationDetails?: ValidationDetail[]
}

export interface Props {
  /** Hiển thị / ẩn modal */
  visible: boolean
  /** Nội dung thông báo lấy từ response (reserveMessage) */
  message?: string
  /** Tiêu đề, mặc định dùng key "NOTIFICATION" */
  title?: string
  onClose: () => void
  onOk?: (unvalidProgramIds: string[]) => void
}

const ReserveWarningContent = ({ message }: { message?: string }) => {
  let parsedData: ReserveWarningData | null = null
  if (message) {
    try {
      const json = typeof message === "string" ? JSON.parse(message) : message
      if (typeof json === "object" && json !== null && (json.Message || json.ValidationDetails)) {
        parsedData = json
      }
    } catch {
      // Message là string thông thường
    }
  }

  if (!parsedData) {
    return (
      <p
        style={{
          margin: 0,
          fontSize: 15,
          color: "#595959",
          lineHeight: 1.6,
          whiteSpace: "pre-line",
          textAlign: "left",
        }}
      >
        {message}
      </p>
    )
  }

  const invalidDetails =
    parsedData.ValidationDetails?.filter(
      (detail) => detail.IsValid === false || !!detail.ErrorMessage
    ) ?? []

  return (
    <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: 12 }}>
      {parsedData.Message && (
        <Alert
          message={parsedData.Message || L("BOOKING_BUDGET_NOTIFICATION")}
          type={parsedData.IsSuccess ? "info" : "warning"}
          showIcon
          style={{ borderRadius: 8, fontSize: 14, fontWeight: 500 }}
        />
      )}

      {invalidDetails.length > 0 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            maxHeight: 320,
            overflowY: "auto",
            paddingRight: 4,
          }}
        >
          {invalidDetails.map((detail, index) => (
            <div
              key={detail.PromotionProgramId || index}
              style={{
                background: "#FFF1F0",
                border: "1px solid #FFA39E",
                borderRadius: 8,
                padding: "12px 14px",
              }}
            >
              {detail.ProgramName && (
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: 14,
                    color: "#CF1322",
                    marginBottom: 6,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Tag color="red" style={{ margin: 0, fontWeight: 500 }}>
                    CTKM
                  </Tag>
                  <span>{detail.ProgramName}</span>
                </div>
              )}
              {detail.ErrorMessage && (
                <div style={{ fontSize: 13, color: "#434343", lineHeight: 1.5 }}>
                  {detail.ErrorMessage}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function showReserveWarningModal(message: string, onOk?: (invalidIds: string[]) => void) {
  let modalInstance: any = null
  let parsedData: ReserveWarningData | null = null
  try {
    const json = typeof message === "string" ? JSON.parse(message) : message
    if (typeof json === "object" && json !== null && (json.Message || json.ValidationDetails)) {
      parsedData = json
    }
  } catch {
    // raw string
  }

  const handleConfirm = () => {
    const invalidIds: string[] = []
    if (parsedData?.ValidationDetails?.length) {
      parsedData.ValidationDetails.forEach((item) => {
        if (item.PromotionProgramId && (item.IsValid === false || !!item.ErrorMessage)) {
          invalidIds.push(String(item.PromotionProgramId))
        }
      })
    }
    if ((parsedData as any)?.budgetPromotionPrograms?.length) {
      ;(parsedData as any).budgetPromotionPrograms.forEach((item: any) => {
        const id =
          typeof item === "string"
            ? item
            : item?.PromotionProgramId || item?.budgetPromotionProgramId || item?.id
        if (id) invalidIds.push(String(id))
      })
    }

    const uniqueInvalidIds = Array.from(new Set(invalidIds))
    onOk?.(uniqueInvalidIds)
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("reserveWarningConfirm", { detail: { invalidIds: uniqueInvalidIds } })
      )
    }
    modalInstance?.destroy()
  }

  modalInstance = Modal.warning({
    icon: null,
    centered: true,
    width: 600,
    maskClosable: false,
    content: (
      <div style={{ textAlign: "center", padding: "12px 8px 4px" }}>
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: "50%",
            background: "#FFF4E5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 18px",
            boxShadow: "0 0 0 8px rgba(250, 140, 22, 0.08)",
          }}
        >
          <ExclamationCircleFilled style={{ fontSize: 42, color: "#FA8C16" }} />
        </div>

        <ReserveWarningContent message={message} />

        <div style={{ marginTop: 24 }}>
          <Button
            type="primary"
            size="large"
            style={{ minWidth: 140, borderRadius: 8 }}
            onClick={handleConfirm}
          >
            {L("BTN_CONFIRM")}
          </Button>
        </div>
      </div>
    ),
    footer: null,
  })
}

/**
 * Modal thông báo khi booking chưa được giữ chỗ (isReserve = false) và
 * server trả về reserveMessage. Thiết kế tách riêng để tái sử dụng.
 */
const ReserveWarningModal = ({ visible, message, title, onClose, onOk }: Props) => {
  let parsedData: ReserveWarningData | null = null
  if (message) {
    try {
      const json = typeof message === "string" ? JSON.parse(message) : message
      if (typeof json === "object" && json !== null && (json.Message || json.ValidationDetails)) {
        parsedData = json
      }
    } catch {
      // Message là string thông thường
    }
  }

  const handleConfirm = () => {
    const invalidIds: string[] = []
    if (parsedData?.ValidationDetails?.length) {
      parsedData.ValidationDetails.forEach((item) => {
        if (item.PromotionProgramId && (item.IsValid === false || !!item.ErrorMessage)) {
          invalidIds.push(String(item.PromotionProgramId))
        }
      })
    }
    if ((parsedData as any)?.budgetPromotionPrograms?.length) {
      ;(parsedData as any).budgetPromotionPrograms.forEach((item: any) => {
        const id =
          typeof item === "string"
            ? item
            : item?.PromotionProgramId || item?.budgetPromotionProgramId || item?.id
        if (id) invalidIds.push(String(id))
      })
    }

    onOk?.(Array.from(new Set(invalidIds)))
    onClose()
  }

  return (
    <Modal
      open={visible}
      onCancel={onClose}
      centered
      width={600}
      footer={null}
      closable={false}
      maskClosable={false}
    >
      <div style={{ textAlign: "center", padding: "12px 8px 4px" }}>
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: "50%",
            background: "#FFF4E5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 18px",
            boxShadow: "0 0 0 8px rgba(250, 140, 22, 0.08)",
          }}
        >
          <ExclamationCircleFilled style={{ fontSize: 42, color: "#FA8C16" }} />
        </div>

        <ReserveWarningContent message={message} />

        <div style={{ marginTop: 24 }}>
          <Button
            type="primary"
            size="large"
            style={{ minWidth: 140, borderRadius: 8 }}
            onClick={handleConfirm}
          >
            {L("BTN_CONFIRM")}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default ReserveWarningModal
