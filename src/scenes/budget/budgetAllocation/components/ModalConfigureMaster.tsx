import { CloseOutlined, PlusOutlined } from "@ant-design/icons"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import { isGranted, L } from "@lib/abpUtility"
import {
  Button,
  Col,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Table,
  message,
} from "antd"

import withRouter from "@components/Layout/Router/withRouter"
import { formatNumber } from "@lib/helper"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import "../../budget.less"
import { appPermissions } from "@lib/appconst"

interface AllocationRow {
  key: string
  budgetTypeCode: string
  amount?: string | number
}

export const isDecimalInvalid = (val: any): boolean => {
  if (val == null || val === "") return false
  const str = String(val)
  const [intPart, decPart = ""] = str.split(".")
  if (decPart.length > 4) return true
  const intLength = intPart.replace("-", "").length
  if (intLength > 14) return true
  return false
}

type Props = {
  visible: boolean
  onCancel: () => void
  budgetTypeDefinitions: any[]
  onSave: (payload: any) => Promise<void>
  initialValues?: any // If editing or viewing details of an existing allocation
  townshipId?: any
  townships?: any[]
  budgetStore: BudgetStore
}

const ModalConfigureMaster: React.FC<Props> = inject(Stores.BudgetStore)(
  observer(
    ({
      visible,
      onCancel,
      budgetTypeDefinitions,
      onSave,
      initialValues,
      townshipId,
      townships,
      budgetStore,
    }) => {
      const [form] = Form.useForm()
      const [rows, setRows] = useState<AllocationRow[]>([])
      const [loading, setLoading] = useState(false)
      const [phaseBudget, setPhaseBudget] = useState<any>(0)

      const activeDefinitions =
        budgetTypeDefinitions.filter((d) => d.isActive) ?? []

      useEffect(() => {
        if (visible) {
          if (initialValues) {
            getDetail()
          }
        } else {
          form.resetFields()
        }
      }, [visible, initialValues, form, townshipId])

      // Recalculate amount reactively when phase budget changes (e.g. changing phase selection)
      useEffect(() => {
        setRows((prevRows) =>
          prevRows.map((r) => ({
            ...r,
          }))
        )
      }, [phaseBudget])

      // Calculate sum of percentages
      const totalValue = rows.reduce(
        (sum, r) => sum + (Number(r.amount) || 0),
        0
      )
      const hasInvalidDecimal = rows.some((r) => isDecimalInvalid(r.amount))
      const hasNegativeAmount = rows.some((r) => Number(r.amount) < 0)
      const isValueValid = totalValue <= phaseBudget && !hasInvalidDecimal && !hasNegativeAmount
      const canUpdate = isGranted(appPermissions.budgetAllocation.configure)
      const getDetail = async () => {
        //Get detail
        await budgetStore.getMasterStructure({
          townshipId: townshipId,
          phaseId: initialValues.phaseId,
        })
        setPhaseBudget(budgetStore.masterStructure?.phaseBudget)
        form.setFieldsValue({
          townshipId: townshipId,
          phaseName: initialValues?.phaseName,
        })
        if (budgetStore.masterStructure?.budgets) {
          setRows(
            budgetStore.masterStructure?.budgets.map(
              (alloc: any, idx: number) => {
                return {
                  key: alloc.id || `row-${idx}-${Date.now()}`,
                  budgetTypeCode: alloc.budgetType,
                  amount: alloc.allocatedAmount,
                }
              }
            )
          )
        } else {
          setRows([])
        }
      }

      const handleAddRow = () => {
        if (totalValue >= phaseBudget) {
          message.warning(L("ALLOCATION_MASTER_FULL_BUDGET"))
          return
        }

        // Find first available budget definition not yet added
        const usedDefinitions = rows.map((r) => r.budgetTypeCode)
        const availableDef = activeDefinitions.find(
          (d) => !usedDefinitions.includes(d.code)
        )

        // Auto-fill remaining budget into the new row's amount
        const allocatedSoFar = rows.reduce(
          (sum, r) => sum + (Number(r.amount) || 0),
          0
        )
        const remainingBudget = Math.max(0, phaseBudget - allocatedSoFar)

        setRows([
          ...rows,
          {
            key: `row-new-${Date.now()}-${Math.random()}`,
            budgetTypeCode: availableDef ? availableDef.code : "",
            amount: remainingBudget,
          },
        ])
      }

      const handleRemoveRow = (key: string) => {
        setRows(rows.filter((r) => r.key !== key))
      }

      const handleRowChange = (
        key: string,
        field: keyof AllocationRow,
        value: any
      ) => {
        setRows(
          rows.map((r) => {
            if (r.key === key) {
              return { ...r, [field]: value }
            }
            return r
          })
        )
      }

      const handleAmountChange = (
        key: string,
        value: string | number | null
      ) => {
        const amt = value || 0
        const amtNum = Number(value) || 0
        const pct = phaseBudget > 0 ? (amtNum / phaseBudget) * 100 : 0
        setRows(
          rows.map((r) => {
            if (r.key === key) {
              return { ...r, percentage: pct, amount: amt }
            }
            return r
          })
        )
      }

      const handleSubmit = async () => {
        setLoading(true)
        try {
          const values = await form.validateFields()
          if (!isValueValid) {
            message.error(L("BUDGET_ALLOCATION_MODAL_MASTER_VALIDATION_ALERT"))
            return
          }

          // Check duplicate funds
          const fundIds = rows.map((r) => r.budgetTypeCode).filter(Boolean)
          const uniqueFundIds = new Set(fundIds)
          if (fundIds.length !== uniqueFundIds.size) {
            message.error(L("BUDGET_ALLOCATION_MODAL_MASTER_VALIDATION_ALERT")) // or duplicate warning
            return
          }

          const payload = {
            townshipId: values.townshipId || townshipId,
            phaseId: initialValues.phaseId,
            entries: rows.map((r) => {
              return {
                budgetTypeCode: r.budgetTypeCode,
                amount: r.amount,
              }
            }),
          }

          await onSave(payload).then(() => onCancel())
        } catch (err) {
          console.error(err)
        } finally {
          setLoading(false)
        }
      }

      const columns = [
        {
          title: L("BUDGET_ALLOCATION_MODAL_MASTER_COL_FUND"),
          dataIndex: "budgetTypeCode",
          key: "budgetTypeCode",
          render: (text: string, record: AllocationRow) => {
            const usedDefinitions = rows
              .map((r) => r.budgetTypeCode)
              .filter((code) => code !== record.budgetTypeCode)
            return (
              <Select
                className="w-100"
                optionLabelProp="label"
                disabled={!canUpdate}
                value={record.budgetTypeCode}
                onChange={(val) =>
                  handleRowChange(record.key, "budgetTypeCode", val)
                }
                placeholder={L("BUDGET_ALLOCATION_MODAL_MASTER_COL_FUND")}
              >
                {activeDefinitions.map((d) => (
                  <Select.Option
                    key={d.code}
                    value={d.code}
                    label={d.code || d.displayName}
                    disabled={usedDefinitions.includes(d.code)}
                  >
                    [{d.code}] {d.displayName}
                  </Select.Option>
                ))}
              </Select>
            )
          },
        },

        {
          title: L("BUDGET_ALLOCATION_MODAL_MASTER_COL_AMOUNT"),
          dataIndex: "amount",
          key: "amount",
          width: 350,
          render: (text: number, record: AllocationRow) => {
            const isError = isDecimalInvalid(record.amount)
            const isNegative = Number(record.amount) < 0
            return (
              <div style={{ display: "flex", flexDirection: "column" }}>
                <BudgetInputNumber
                  placeholder={L(
                    "BUDGET_ALLOCATION_MODAL_MASTER_COL_AMOUNT_PLACEHOLDER"
                  )}
                  value={record.amount}
                  disabled={!canUpdate}
                  status={isError || isNegative ? "error" : undefined}
                  onChange={(val) => handleAmountChange(record.key, val)}
                />
                {isNegative && (
                  <div
                    style={{
                      color: "#ff4d4f",
                      fontSize: "11px",
                      marginTop: "4px",
                      textAlign: "left",
                    }}
                  >
                    {L("MIN_VALUE_{0}", 0)}
                  </div>
                )}
                {isError && !isNegative && (
                  <div
                    style={{
                      color: "#ff4d4f",
                      fontSize: "11px",
                      marginTop: "4px",
                      textAlign: "left",
                    }}
                  >
                    {L("BUDGET_RULE_DECIMAL_18_4")}
                  </div>
                )}
              </div>
            )
          },
        },
        {
          title: L("BUDGET_ALLOCATION_MODAL_MASTER_COL_ACTIONS"),
          key: "actions",
          width: 90,
          align: "center" as const,
          hidden: !canUpdate,
          render: (text: any, record: AllocationRow) => (
            <Button
              className="btn-budget-red"
              onClick={() => handleRemoveRow(record.key)}
              disabled={rows.length <= 1}
            >
              {L("PROMOTIONS_COL_DELETE")}
            </Button>
          ),
        },
      ]
      const { isLoadingDetail } = budgetStore
      return (
        <Modal
          width={800}
          open={visible}
          onCancel={onCancel}
          centered
          className="budget-detail-modal"
          maskClosable={false}
          title={
            <span
              style={{ color: "#8c111c", fontWeight: 700, fontSize: "18px" }}
            >
              {L("BUDGET_ALLOCATION_MODAL_MASTER_TITLE")}
            </span>
          }
          closeIcon={<CloseOutlined />}
          footer={null}
          destroyOnClose
        >
          <div style={{ padding: "8px 0" }}>
            <Form form={form} layout="vertical">
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="townshipId"
                    label={L("BUDGET_MODAL_TOWNSHIP")}
                    extra={
                      <div
                        style={{ color: "#8c8c8c", fontSize: 12, marginTop: 4 }}
                      >
                        {L("BUDGET_ALLOCATION_MODAL_MASTER_WORKFLOW_HINT")}
                      </div>
                    }
                  >
                    <Select disabled placeholder={L("PHASE_SELECT_TOWNSHIP")}>
                      {townships?.map((t) => (
                        <Select.Option key={t.id} value={t.id}>
                          {t.name}
                        </Select.Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="phaseName" label={L("BUDGET_DETAIL_PHASE")}>
                    <Input disabled />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label={L("BUDGET_ALLOCATION_CARD_SUB")}>
                    <Input
                      readOnly
                      disabled
                      value={`${phaseBudget.toLocaleString("vi-VN")} VNĐ`}
                      style={{
                        background: "#f5f5f5",
                        fontWeight: 700,
                        color: "#595959",
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="phaseName"
                    label={L("BUDGET_ALLOCATION_MODAL_MASTER_NAME")}
                  >
                    <Input
                      disabled
                      placeholder={L(
                        "BUDGET_ALLOCATION_MODAL_MASTER_NAME_PLACEHOLDER"
                      )}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <div className="budget-mapping-divider">
                {L("BUDGET_ALLOCATION_MODAL_MASTER_SUB")}
              </div>
              <Table
                className="budget-allocation-table"
                dataSource={rows}
                columns={columns}
                pagination={false}
                loading={isLoadingDetail}
                rowKey="key"
                size="middle"
                summary={() => {
                  const sumAmount = rows.reduce(
                    (sum, r) => sum + (Number(r.amount) || 0),
                    0
                  )
                  return (
                    <Table.Summary.Row
                      style={{
                        background: "#fafafa",
                        fontWeight: 700,
                        fontSize: "14px",
                      }}
                    >
                      <Table.Summary.Cell index={0}>
                        <span
                          style={{
                            textTransform: "uppercase",
                            fontWeight: 700,
                          }}
                        >
                          {L("BUDGET_ALLOCATION_MODAL_MASTER_TOTAL")}
                        </span>
                      </Table.Summary.Cell>

                      <Table.Summary.Cell index={3} colSpan={2} align="right">
                        <span style={{ color: "#1d6fb8", fontWeight: 700 }}>
                          {formatNumber(sumAmount)}
                        </span>
                        <span style={{ color: "#b8373e", fontWeight: 700 }}>
                          /{formatNumber(phaseBudget)} VNĐ
                        </span>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  )
                }}
              />

              {canUpdate && <div style={{ marginTop: 16 }}>
                <Button
                  className="btn-add-fund"
                  onClick={handleAddRow}
                  icon={<PlusOutlined />}
                  disabled={rows.length >= activeDefinitions.length}
                >
                  {L("BUDGET_ALLOCATION_MODAL_MASTER_BTN_ADD")}
                </Button>
              </div>}
            </Form>
          </div>
          <div className="budget-footer-actions">
            <Button className="btn-budget-secondary" onClick={onCancel}>
              {L("BTN_CLOSE")}
            </Button>
            {canUpdate && <Button
              className="btn-budget-primary"
              onClick={handleSubmit}
              loading={loading}
              disabled={!isValueValid || loading}
            >
              {L("BUDGET_ALLOCATION_MODAL_MASTER_BTN_SAVE")}
            </Button>}
          </div>
        </Modal>
      )
    }
  )
)
export default withRouter(ModalConfigureMaster)
