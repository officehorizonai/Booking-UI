import React from "react"
import { Table, Select, Button } from "antd"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import { PlusOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import DataTableBudget from "@components/DataTable/DataTableBudget"
import { filterOptions, formatNumber } from "@lib/helper"

type BudgetType = {
  code: string
  [key: string]: any
}

type WbsOption = {
  id: string
  code: string
  displayName: string
}

type WbsRow = {
  id: string
  wbsCode: string
  percentage: number
}

type Props = {
  budgetTypes: BudgetType[]
  amounts: { [code: string]: string | number }
  wbsLists: { [code: string]: WbsRow[] }
  isDetail: boolean
  wbsOptions: WbsOption[]
  handleWbsFieldChange: (
    code: string,
    id: string,
    field: "wbsCode" | "percentage",
    value: any
  ) => void
  removeWbsRow: (code: string, id: string) => void
  addWbsRow: (code: string) => void
}

const calcWbsAmount = (allocatedValue: number, percentage?: number) => {
  const val = allocatedValue * ((percentage || 0) / 100)
  return Math.round(val * 10000) / 10000
}

const BudgetWbsTab: React.FC<Props> = ({
  budgetTypes,
  amounts,
  wbsLists,
  isDetail,
  wbsOptions,
  handleWbsFieldChange,
  removeWbsRow,
  addWbsRow,
}) => {
  const activeFunds = budgetTypes.filter((t) => (Number(amounts[t.code]) || 0) > 0)

  return (
    <>
      {activeFunds.map((t) => {
        const code = t.code
        const allocatedValue = Number(amounts[code]) || 0
        const list = wbsLists[code] || []

        const detailColumns = [
          {
            title: <span style={{ textTransform: "uppercase" }}>{L("COMMISSION_WBS_CODE")}</span>,
            dataIndex: "wbsCode",
            render: (val: string) => <span className="wbs-detail-code">{val || "--"}</span>,
          },
          {
            title: L("PROMOTIONS_COL_PERCENTAGE"),
            dataIndex: "percentage",
            align: "center" as const,
            width: 180,
            render: (val: number) => (
              <span className="wbs-detail-percentage">
                {val !== undefined && val !== null ? Number(val).toFixed(2).replace(".", ",") : "0,00"} %
              </span>
            ),
          },
          {
            title: L("PROMOTIONS_COL_AMOUNT_VND"),
            dataIndex: "allocatedAmount",
            align: "center" as const,
            width: 280,
            render: (_: any, record: WbsRow) => {
              const amount = calcWbsAmount(allocatedValue, record.percentage)
              return (
                <span className="wbs-detail-amount">
                  {amount.toLocaleString("vi-VN", { minimumFractionDigits: 0, maximumFractionDigits: 4 })} VNĐ
                </span>
              )
            },
          },
        ]

        const editColumns = [
          {
            title: (
              <span style={{ textTransform: "uppercase" }}>
                {L("COMMISSION_WBS_CODE")} <span style={{ color: "#ff4d4f" }}>*</span>
              </span>
            ),
            dataIndex: "wbsCode",
            render: (_: any, record: WbsRow) => {
              // Các mã WBS đã được chọn ở dòng khác, tính trên TẤT CẢ các loại quỹ
              // (1 mã WBS trong 1 detail chỉ được chọn 1 lần, không phân biệt quỹ)
              const usedWbsCodes = new Set(
                Object.values(wbsLists)
                  .flat()
                  .filter((r) => r.id !== record.id)
                  .map((r) => r.wbsCode)
                  .filter((wbsCode): wbsCode is string => !!wbsCode)
              )

              return (
                <Select
                  showSearch
                  disabled={isDetail}
                  value={record.wbsCode || undefined}
                  optionLabelProp="label"
                  filterOption={filterOptions}
                  onChange={(val) => handleWbsFieldChange(code, record.id, "wbsCode", val)}
                  placeholder={L("BUDGET_PROMOTION_SELECT_WBS_PLACEHOLDER")}
                  style={{ width: "100%" }}
                  // Dropdown rộng động theo nội dung, có chặn min/max để không tràn ra ngoài màn hình
                  popupMatchSelectWidth={false}
                  dropdownStyle={{ minWidth: 260, maxWidth: "min(860px, 90vw)" }}
                  listHeight={320}
                  optionFilterProp="children"
                >
                  {wbsOptions.map((d) => (
                    <Select.Option
                      key={d.id}
                      value={d.code}
                      label={d.code}
                      disabled={usedWbsCodes.has(d.code)}
                    >

                      [{d.code}] {d.displayName}

                    </Select.Option>
                  ))}
                </Select>
              )
            },
          },
          {
            title: L("PROMOTIONS_COL_PERCENTAGE"),
            dataIndex: "percentage",
            width: 180,
            align: "center" as const,
            render: (_: any, record: WbsRow) => {
              return (
                <BudgetInputNumber
                  inputVariant="percentage"
                  disabled={isDetail}
                  className="percentage-input"
                  value={record.percentage}
                  onChange={(val) => {
                    const num = val !== null ? Number(val) : 0
                    const newPct = Math.round(num * 100000000) / 100000000
                    handleWbsFieldChange(code, record.id, "percentage", newPct)
                  }}
                />
              )
            },
          },
          {
            title: L("PROMOTIONS_COL_AMOUNT_VND"),
            dataIndex: "allocatedAmount",
            width: 280,
            align: "center" as const,
            render: (_: any, record: WbsRow) => {
              const wbsAmt = calcWbsAmount(allocatedValue, record.percentage)
              return (
                <BudgetInputNumber
                  disabled={isDetail}
                  className="amount-input"
                  value={wbsAmt}
                  readOnly
                  precision={4}
                  decimalSeparator=","
                />
              )
            },
          },
          {
            title: L("BTN_CLEAR"),
            width: 120,
            align: "center" as const,
            render: (_: any, record: WbsRow) => (
              <Button
                disabled={isDetail}
                onClick={() => removeWbsRow(code, record.id)}
                className="btn-budget-red"
                size="small"
              >
                <span style={{ padding: 4 }}>{L("BTN_CLEAR")}</span>
              </Button>
            ),
          },
        ]

        const columns = isDetail ? detailColumns : editColumns

        return (
          <div key={code} className="wbs-section-box">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    fontWeight: "bold",
                    fontSize: 16,
                    color: "#1890ff",
                    textTransform: "uppercase",
                  }}
                >
                  | {L("BUDGET_ALLOCATION_MODAL_MASTER_COL_FUND")} {code}
                </span>
                {(() => {
                  const totalPct = list.reduce((sum, r) => sum + (r.percentage || 0), 0)
                  const rounded = Math.round(totalPct * 100) / 100
                  if (rounded > 100) {
                    const over = Math.round((rounded - 100) * 100) / 100
                    return (
                      <span className="budget-status-tag red" style={{ fontSize: 11 }}>
                        {L("_OVER")} {over}%
                      </span>
                    )
                  }
                  if (rounded < 100 && list.length > 0) {
                    const left = Math.round((100 - rounded) * 100) / 100
                    return (
                      <span className="budget-status-tag orange " style={{ fontSize: 11 }}>
                        {L("_REMAINING")}  {left}%
                      </span>
                    )
                  }
                  return null
                })()}
              </div>
              <div>
                <strong style={{ fontSize: 16, fontWeight: 700 }}>
                  {formatNumber(allocatedValue)} VNĐ
                </strong>
              </div>
            </div>

            <DataTableBudget
              resizableKey="wbs-select-table"
              resizableOptions={{
                initialWidths: {
                  wbsCode: 320,
                  percentage: 180,
                  allocatedAmount: 280,
                },
              }}
            >
              <Table dataSource={list} rowKey="id" pagination={false} size="small" columns={columns} />
            </DataTableBudget>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 8,
              }}
            >
              {!isDetail && (
                <Button onClick={() => addWbsRow(code)} icon={<PlusOutlined />} className="btn-budget-blue">
                  {L("PROMOTIONS_BTN_ADD_WBS")} {code}
                </Button>
              )}
            </div>
          </div>
        )
      })}

      {activeFunds.length === 0 && (
        <div style={{ textAlign: "center", padding: 24, color: "#8c8c8c" }}>
          {L("BUDGET_PROMOTION_WBS_TAB_EMPTY_HINT")}
        </div>
      )}
    </>
  )
}

export default BudgetWbsTab