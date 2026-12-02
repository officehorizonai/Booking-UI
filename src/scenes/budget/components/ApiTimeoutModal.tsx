import { ExclamationCircleFilled } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { Button, Modal, Tag } from "antd"

/**
 * Modal thông báo dùng chung cho toàn bộ API tạo/sửa/xóa/lấy dữ liệu (getdata)
 * thuộc module Budget (src/scenes/budget) khi bị timeout.
 *
 * Yêu cầu: dù có nhiều API bị timeout liên tiếp (ví dụ 5 API), chỉ hiển thị
 * DUY NHẤT 1 modal — các lần timeout sau sẽ được cộng dồn vào danh sách bên
 * trong modal đang mở (cập nhật nội dung), không mở modal mới.
 */

interface TimeoutEntry {
  key: string
  method: string
  action: string
  resource: string
  endpoint: string
  url: string
  count: number
  lastOccurredAt: number
}

// Map tên resource (segment sau /app/) sang nhãn tiếng Việt dễ hiểu.
const BUDGET_RESOURCE_LABELS: Record<string, string> = {
  BudgetTownship: "Ngân sách Township",
  BudgetPhase: "Giai đoạn (Phase)",
  BudgetTypeDefinition: "Loại quỹ",
  BudgetPromotionType: "Loại CTKM",
  BudgetWbsDefinition: "WBS",
  BudgetAllocation: "Phân bổ ngân sách",
  BudgetPromotion: "Chương trình khuyến mãi (CTKM)",
  BudgetCommission: "Chính sách hoa hồng (HHĐL)",
  BudgetAdjustment: "Điều chỉnh ngân sách",
}

// Map HTTP method sang nhóm hành động: tạo / sửa / xóa / getdata.
const METHOD_ACTION_LABELS: Record<string, string> = {
  get: "Lấy dữ liệu",
  post: "Tạo / Thực hiện",
  put: "Cập nhật",
  delete: "Xóa",
}

// Các API budget hiện tại đều nằm dưới /api/services/app/Budget*/...
// Giữ thêm 2 pattern legacy (/api/phases, /api/allocations) đang được
// budgetService.ts sử dụng để không bị bỏ sót.
const BUDGET_URL_PATTERN = /\/Budget[A-Za-z]*\//i
const LEGACY_BUDGET_URL_PATTERN = /^\/?api\/(phases|allocations)\//i

export function isBudgetTimeoutTarget(url?: string | null): boolean {
  if (!url) return false
  return BUDGET_URL_PATTERN.test(url) || LEGACY_BUDGET_URL_PATTERN.test(url)
}

function describeBudgetApi(url: string, method: string) {
  const httpMethod = (method || "get").toLowerCase()
  const match = url.match(/\/([A-Za-z]+)\/([A-Za-z]+)(?:$|[/?])/)
  const resourceKey = match?.[1] || ""
  const endpoint = match?.[2] || url
  const resource = BUDGET_RESOURCE_LABELS[resourceKey] || resourceKey || url
  const action = METHOD_ACTION_LABELS[httpMethod] || httpMethod.toUpperCase()
  return { resource, action, endpoint }
}

let modalInstance: { destroy: () => void; update: (config: any) => void } | null = null
let entries: TimeoutEntry[] = []

function resetTimeoutModalState() {
  modalInstance = null
  entries = []
}

function handleClose() {
  modalInstance?.destroy()
  resetTimeoutModalState()
}

function renderContent() {
  return (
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

      <div style={{ fontSize: 16, fontWeight: 600, color: "#262626", marginBottom: 8 }}>
        Kết nối không ổn định
      </div>
      <p style={{ margin: "0 0 16px", fontSize: 14, color: "#595959", lineHeight: 1.6 }}>
        Yêu cầu tới máy chủ đã quá thời gian chờ (timeout). Vui lòng kiểm tra lại kết nối mạng
        của bạn rồi thử lại. Danh sách yêu cầu bị timeout:
      </p>

      <div
        style={{
          textAlign: "left",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          maxHeight: 280,
          overflowY: "auto",
          paddingRight: 4,
        }}
      >
        {entries.map((entry) => (
          <div
            key={entry.key}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              background: "#FFF7E6",
              border: "1px solid #FFD591",
              borderRadius: 8,
              padding: "8px 12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <Tag color="orange" style={{ margin: 0, flexShrink: 0 }}>
                {entry.action}
              </Tag>
              <span
                style={{
                  fontSize: 13,
                  color: "#434343",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={entry.url}
              >
                {entry.resource} — {entry.endpoint}
              </span>
            </div>
            {entry.count > 1 && (
              <Tag color="red" style={{ margin: 0, flexShrink: 0 }}>
                x{entry.count}
              </Tag>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <Button
          type="primary"
          size="large"
          style={{ minWidth: 160, borderRadius: 8 }}
          onClick={handleClose}
        >
          {L("BTN_CONFIRM")}
        </Button>
      </div>
    </div>
  )
}

/**
 * Gọi khi 1 request tới API budget (tạo/sửa/xóa/getdata) bị timeout.
 * - Nếu chưa có modal nào đang mở → mở modal mới.
 * - Nếu đã có modal đang mở → chỉ cộng dồn API bị lỗi vào danh sách và
 *   cập nhật nội dung modal hiện tại (không mở modal thứ 2).
 */
export function notifyApiTimeout(url?: string | null, method?: string | null) {
  if (!isBudgetTimeoutTarget(url)) return

  const requestUrl = url || ""
  const requestMethod = method || "get"
  const { resource, action, endpoint } = describeBudgetApi(requestUrl, requestMethod)
  const key = `${requestMethod.toLowerCase()}:${requestUrl}`

  const existing = entries.find((entry) => entry.key === key)
  if (existing) {
    existing.count += 1
    existing.lastOccurredAt = Date.now()
  } else {
    entries.push({
      key,
      method: requestMethod,
      action,
      resource,
      endpoint,
      url: requestUrl,
      count: 1,
      lastOccurredAt: Date.now(),
    })
  }

  if (modalInstance) {
    modalInstance.update({ content: renderContent() })
    return
  }

  modalInstance = Modal.warning({
    icon: null,
    centered: true,
    width: 560,
    maskClosable: false,
    closable: false,
    footer: null,
    content: renderContent(),
  })
}
