import React, { useMemo } from "react"
import { Card, Row, Col } from "antd"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"
import { isDecimalInvalid } from "../budgetAllocation/components/ModalConfigureMaster"

type CategoryUsageInfo = {
  allocated: number
  used: number
  available: number
  currentUsage: number
  loaded: boolean
}

type Props = {
  budgetTypes: any[]
  amounts: { [code: string]: string | number }
  totalBudget: number
  isDetail: boolean
  mode: "create" | "edit" | "copy" | "detail"
  handleAmountChange: (code: string, value: string | number | null) => void
  /** allocated/used/available theo từng mã quỹ (từ GetAllocationDetailByCategory) */
  availabilityMap?: { [code: string]: CategoryUsageInfo }
}

const BudgetAllocationCard: React.FC<Props> = ({
  budgetTypes,
  amounts,
  totalBudget,
  isDetail,
  mode,
  handleAmountChange,
  availabilityMap,
}) => {
  // Memoize sums and percentage to prevent recalculating on every render
  const totalAllocated = useMemo(() => {
    return Object.values(amounts).reduce<number>((sum, val) => sum + (Number(val) || 0), 0)
  }, [amounts])

  const remaining = totalBudget - totalAllocated
  const percent = totalBudget > 0 ? (totalAllocated / totalBudget) * 100 : 0

  // Tag configuration mapping based on remaining status
  const tagConfig = useMemo(() => {
    const baseStyle: React.CSSProperties = {
      padding: "4px 12px",
      borderRadius: "4px",
      fontWeight: "bold",
      fontSize: "13px",
    }

    if (remaining === 0) {
      return {
        style: {
          ...baseStyle,
          background: "#f6ffed",
          border: "1px solid #b7eb8f",
          color: "#389e0d",
        },
        text: L("IS_ALLOCATED_FULL"),
        barColor: "#52c41a",
      }
    }

    if (remaining < 0) {
      return {
        style: {
          ...baseStyle,
          background: "#fff1f0",
          border: "1px solid #ffa39e",
          color: "#cf1322",
        },
        text: `${L("_OVER")} ${formatNumber(Math.abs(remaining))} VNĐ`,
        barColor: "#ff4d4f",
      }
    }

    return {
      style: {
        ...baseStyle,
        background: "#fffbe6",
        border: "1px solid #ffe58f",
        color: "#d48806",
      },
      text: `${L("PAYMENT_SCHEDULE_REMAINING")} ${formatNumber(remaining)} VNĐ`,
      barColor: "#b32424",
    }
  }, [remaining])

  return (
    <Card style={{ marginBottom: 16 }}>
      <div>
        <span style={{ borderLeft: "4px solid #b32424", paddingLeft: "8px", fontWeight: "bold", fontSize: 16 }}>
          {L("PROMOTIONS_TAB_ALLOCATION")}
        </span>
      </div>

      <div style={{ marginTop: 16 }}>
        {budgetTypes.map((t) => {
          const amt = Number(amounts[t.code]) || 0
          const usage = availabilityMap?.[t.code]
          // Giới hạn nhập = phần còn có thể phân bổ (available) nếu đã có dữ liệu,
          // ngược lại dùng ngân sách phân bổ cho quỹ (commissionAmount).
          const limit = usage?.loaded ? usage.available : t.commissionAmount
          // Không cảnh báo vượt hạn mức khi ở mode xem chi tiết (chỉ hiển thị, không nhập liệu)
          const isExceeded = !isDetail && limit !== undefined && amt > limit

          return (
            <Row key={t.code} align="middle" style={{ padding: "12px 0", borderBottom: "1px solid #f0f0f0" }}>
              <Col span={12} className="flex align-items-center">
                <div>
                  <span className="budget-status-tag blue">
                    {t.code}
                  </span>
                  {usage?.loaded && (
                    <div style={{ marginTop: 6, fontSize: 12, display: "flex", gap: 6, whiteSpace: "nowrap", color: "#8c8c8c" }}>
                      <div>
                        {L("_LIMITED")}:{" "}
                        <span >
                          {formatNumber(usage.allocated)}
                        </span>
                      </div>
                      <div>•</div>
                      <div >
                        {L("BUDGET_USAGED")}:{" "}
                        <span style={{ fontWeight: 600 }}>
                          {formatNumber(usage.used)}
                        </span>
                      </div>
                      <div>•</div>
                      <div >
                        {L("BUDGET_DETAIL_AVAILABLE")}:{" "}
                        <span style={{ fontWeight: 600 }}>
                          {formatNumber(usage.available)}
                        </span>
                      </div>
                    </div>
                  )}
                  {/* {mode !== "detail" && !usage?.loaded && t.commissionAmount !== undefined && (
                    <span style={{ color: "#8c8c8c", fontSize: 13, marginLeft: 8 }}>
                      {`${L("_LIMITED")}: ${formatNumber(t.commissionAmount)} VNĐ`}
                    </span>
                  )} */}
                </div>
              </Col>

              <Col span={12} style={{ textAlign: "right" }}>
                <div className="fund-allocation-input-number" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                  <BudgetInputNumber
                    disabled={isDetail}
                    status={isExceeded || isDecimalInvalid(amt) ? "error" : undefined}
                    value={amt === 0 && mode === "create" ? undefined : amt}
                    onChange={(val) => handleAmountChange(t.code, val)}
                    style={{ width: "60%" }}
                  />
                  {isExceeded && (
                    <div style={{ color: "#ff4d4f", fontSize: "11px", marginTop: "4px", width: "60%", textAlign: "left" }}>
                      {L("BUDGET_ALLOCATION_LIMIT_EXCEEDED")}
                    </div>
                  )}
                  {isDecimalInvalid(amt) && (
                    <div style={{ color: "#ff4d4f", fontSize: "11px", marginTop: "4px", width: "60%", textAlign: "left" }}>
                      {L("BUDGET_RULE_DECIMAL_18_4")}
                    </div>
                  )}
                </div>
              </Col>
            </Row>
          )
        })}
      </div>

      {
        mode !== 'detail' && <div style={{
          border: "1px solid #f0f0f0",
          borderRadius: "8px",
          padding: "16px",
          marginTop: "16px",
          backgroundColor: "#fafafa"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <span style={{ fontSize: "14px", fontWeight: "bold", color: "#262626" }}>
              <span style={{ color: "#2253c5" }}>{formatNumber(totalAllocated)}</span>/{formatNumber(totalBudget)} VNĐ
            </span>
            <span style={tagConfig.style}>
              {tagConfig.text}
            </span>
          </div>

          <div style={{
            width: "100%",
            height: "8px",
            backgroundColor: "#e8e8e8",
            borderRadius: "4px",
            overflow: "hidden"
          }}>
            <div style={{
              width: `${Math.min(percent, 100)}%`,
              height: "100%",
              backgroundColor: tagConfig.barColor,
              borderRadius: "4px",
              transition: "width 0.3s ease"
            }} />
          </div>
        </div>
      }
    </Card >
  )
}

export default BudgetAllocationCard
