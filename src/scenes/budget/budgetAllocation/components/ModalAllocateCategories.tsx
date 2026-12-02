import { CloseOutlined } from "@ant-design/icons"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import withRouter from "@components/Layout/Router/withRouter"
import { isGranted, L } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import { formatNumber } from "@lib/helper"
import { allocationAmountRules } from "@scenes/budget/budgetRules"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Form, List, Modal, Row } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useMemo, useState } from "react"
import "../../budget.less"

type Props = {
  visible: boolean
  onCancel: () => void
  townshipId?: any
  initialValues?: any
  fund?: any
  onSave: (payload: any) => Promise<void>
  townships?: any[]
  budgetStore: BudgetStore
  isEdit: boolean
}

interface UsageTotals {
  totalAllocation: number
  totalConsumed: number
  totalReserved: number
  totalAvailable: number
}

/**
 * totalAvailable = tổng tiền (số nhập ở ô CTKM/HHĐL) - tổng phân bổ (sum allocationAmount),
 * KHÔNG phải tổng của availableAmount từng item.
 */
const calculateTotals = (
  items: Array<{ allocationAmount?: number; reservedAmount?: number; consumedAmount?: number }>,
  totalAmount: number
): UsageTotals => {
  const base = items.reduce(
    (acc, item) => ({
      totalAllocation: acc.totalAllocation + Math.round(Number(item?.allocationAmount) || 0),
      totalReserved: acc.totalReserved + Math.round(Number(item?.reservedAmount) || 0),
      totalConsumed: acc.totalConsumed + Math.round(Number(item?.consumedAmount) || 0),
    }),
    { totalAllocation: 0, totalConsumed: 0, totalReserved: 0 }
  )
  return {
    ...base,
    totalAvailable: Math.round(Number(totalAmount) || 0) - base.totalAllocation,
  }
}

/** Card tổng hợp (1 card, 3 dòng) reserved / khả dụng cho cả CTKM + HHĐL của quỹ */
const CategoryUsageSummary: React.FC<UsageTotals> = ({ totalAllocation, totalConsumed, totalReserved, totalAvailable }) => (
  <div className="category-usage-summary">
    <div className="cus-row">
      <span className="cus-label">{L("BUDGET_TOTAL_ALLOCATION")}</span>
      <span className="cus-value allocated">{formatNumber(Math.round(totalAllocation || 0))} VNĐ</span>
    </div>
    <div className="cus-row">
      <span className="cus-label">{L("BUDGET_TOTAL_RESERVED")}</span>
      <span className="cus-value reserved">{formatNumber(Math.round(totalReserved || 0))} VNĐ</span>
    </div>
    <div className="cus-row">
      <span className="cus-label">{L("BUDGET_TOTAL_USAGED")}</span>
      <span className="cus-value used">{formatNumber(Math.round(totalConsumed || 0))} VNĐ</span>
    </div>
    <div className="cus-row">
      <span className="cus-label">{L("BUDGET_TOTAL_AVAILABLE")}</span>
      <span className="cus-value available">{formatNumber(Math.round(totalAvailable || 0))} VNĐ</span>
    </div>
  </div>
)

/** Chi tiết sử dụng cho từng item trong danh sách (Đã dùng, Tạm giữ, Khả dụng) */
const CategoryUsageItemRow: React.FC<{ item: any }> = ({ item }) => (
  <div className="category-usage-item-row">
    <div className="cuir-row">
      <span className="cuir-label">{L("BUDGET_ITEM_ALLOCATION")}</span>
      <span className="val allocated">
        {formatNumber(item.allocationAmount != null ? Math.round(Number(item.allocationAmount)) : undefined)}
      </span>
    </div>
    <div className="cuir-row">
      <span className="cuir-label">{L("BUDGET_ITEM_RESERVED")}</span>
      <span className="val reserved">
        {formatNumber(item.reservedAmount != null ? Math.round(Number(item.reservedAmount)) : undefined)}
      </span>
    </div>
    <div className="cuir-row">
      <span className="cuir-label">{L("BUDGET_USAGED")}</span>
      <span className="val used">
        {formatNumber(item.consumedAmount != null ? Math.round(Number(item.consumedAmount)) : undefined)}
      </span>
    </div>
    <div className="cuir-row">
      <span className="cuir-label">{L("BUDGET_DETAIL_AVAILABLE")}</span>
      <span className="val available">
        {formatNumber(item.availableAmount != null ? Math.round(Number(item.availableAmount)) : undefined)}
      </span>
    </div>
  </div>
)

interface CategoryAllocationColumnProps {
  title: string
  name: string
  inputClassName: string
  canUpdate: boolean
  loading: boolean
  items: any[]
  nameKey: string
  totals: UsageTotals
}

/** Cột phân bổ ngân sách cho từng loại (CTKM / HHĐL) */
const CategoryAllocationColumn: React.FC<CategoryAllocationColumnProps> = ({
  title,
  name,
  inputClassName,
  canUpdate,
  loading,
  items,
  nameKey,
  totals,
}) => (
  <Col span={12} style={{ display: "flex", flexDirection: "column" }}>
    <div
      style={{
        fontSize: 12,
        fontWeight: 700,
        color: "#8c8c8c",
        textTransform: "uppercase",
      }}
    >
      {title}
    </div>
    <Form.Item name={name} rules={allocationAmountRules()}>
      <BudgetInputNumber
        className={inputClassName}
        readOnly={!canUpdate}
        placeholder={L("BUDGET_ALLOCATION_MODAL_MASTER_COL_AMOUNT_PLACEHOLDER")}
      />
    </Form.Item>
    <div style={{ maxHeight: 300, overflowY: "auto", flex: 1, paddingBottom: 6 }}>
      <List
        size="small"
        loading={loading}
        dataSource={items}
        renderItem={(item) => (
          <List.Item
            style={{
              padding: 6,
              border: "1px solid #d6d6d6",
              marginTop: 6,
              borderRadius: 6,
            }}
          >
            <div style={{ width: "100%" }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: "#333" }}>
                {item[nameKey]}
              </div>
              <CategoryUsageItemRow item={item} />
            </div>
          </List.Item>
        )}
      />
    </div>
    <CategoryUsageSummary
      totalAllocation={totals.totalAllocation}
      totalConsumed={totals.totalConsumed}
      totalReserved={totals.totalReserved}
      totalAvailable={totals.totalAvailable}
    />
  </Col>
)

const ModalAllocateCategories: React.FC<Props> = inject(Stores.BudgetStore)(
  observer(
    ({
      visible,
      onCancel,
      townshipId,
      initialValues,
      fund,
      onSave,
      townships,
      budgetStore,
      isEdit,
    }) => {
      const [form] = Form.useForm()

      const [loading, setLoading] = useState(false)
      const [detailLoading, setDetailLoading] = useState(false)
      const [promotionPrograms, setPromotionPrograms] = useState<any[]>([])
      const [commissionPolicies, setCommissionPolicies] = useState<any[]>([])

      const promoAmount = Number(Form.useWatch("promotionAmount", form)) || 0
      const commAmount = Number(Form.useWatch("commissionAmount", form)) || 0

      const promotionTotals = useMemo(
        () => calculateTotals(promotionPrograms, promoAmount),
        [promotionPrograms, promoAmount]
      )
      const commissionTotals = useMemo(
        () => calculateTotals(commissionPolicies, commAmount),
        [commissionPolicies, commAmount]
      )

      const fundBudget = fund?.allocatedAmount || 0
      const used = parseFloat((promoAmount + commAmount).toFixed(4))
      const over = parseFloat((used - fundBudget).toFixed(4))
      const remaining = parseFloat((fundBudget - used).toFixed(4))
      const isValueValid = fundBudget >= used

      // Lookup Township Name
      const township = townships?.find((t) => t.id === townshipId)
      const townshipName = township ? township.name : ""

      useEffect(() => {
        if (visible && initialValues) {
          getDetail()
        } else {
          form.resetFields()
          setPromotionPrograms([])
          setCommissionPolicies([])
        }
      }, [visible, initialValues, form, fundBudget])

      const getDetail = async () => {
        form.setFieldsValue({
          promotionAmount: fund?.promotionAmount,
          commissionAmount: fund?.commissionAmount,
        })

        const budgetId = fund?.budgetId
        const budgetType = fund?.budgetType
        if (!budgetId) {
          setPromotionPrograms([])
          setCommissionPolicies([])
          return
        }

        try {
          setDetailLoading(true)
          const detail = await budgetStore.getAllocationDetailByCategory({ budgetId, budgetType })
          setPromotionPrograms(detail?.promotionPrograms || [])
          setCommissionPolicies(detail?.commissionPolicies || [])
        } catch (err) {
          console.error(err)
          setPromotionPrograms([])
          setCommissionPolicies([])
        } finally {
          setDetailLoading(false)
        }
      }

      const handleSubmit = async () => {
        setLoading(true)
        try {
          const values = await form.validateFields()
          const payload = {
            townshipId,
            budgetId: fund.budgetId,
            promotionAmount: values.promotionAmount,
            commissionAmount: values.commissionAmount,
          }
          await onSave(payload)
          onCancel()
        } catch (err) {
          console.error(err)
        } finally {
          setLoading(false)
        }
      }

      const canUpdate = isEdit && isGranted(appPermissions.budgetAllocation.configure)

      return (
        <Modal
          width={750}
          open={visible}
          onCancel={onCancel}
          className="budget-detail-modal"
          maskClosable={false}
          centered
          title={
            <span style={{ color: "#8c111c", fontWeight: 700, fontSize: 18 }}>
              {L("BUDGET_ALLOCATION_TAB_CATEGORY")}
            </span>
          }
          closeIcon={<CloseOutlined />}
          footer={null}
          destroyOnClose
        >
          <Form form={form} layout="vertical">
            {/* Metadata Card */}
            <div className="category-metadata-card">
              <Row gutter={[16, 8]}>
                <Col span={12}>
                  <span className="meta-label">
                    {L("BUDGET_MODAL_TOWNSHIP")}:{" "}
                  </span>
                  <span className="meta-value">{townshipName}</span>
                </Col>
                <Col span={12}>
                  <span className="meta-label">
                    {L("BUDGET_DETAIL_PHASE")}:{" "}
                  </span>
                  <span className="meta-value">
                    {initialValues?.phaseName || ""}
                  </span>
                </Col>
                <Col span={12}>
                  <span className="meta-label">
                    {L("BUDGET_ALLOCATION_CARD_SUB")}:{" "}
                  </span>
                  <span className="meta-value budget">
                    {formatNumber(initialValues?.phaseBudget || 0)} VNĐ
                  </span>
                </Col>
              </Row>
            </div>
            {/* Allocation Box */}
            <div className="category-allocation-box">
              <div className="box-header">
                <span className="fund-name">● {fund?.budgetType || ""}</span>
                <div>
                  <span className="fund-budget">
                    {over > 0 && (
                      <span className="budget-status-tag red">
                        {L("_OVER")}: {formatNumber(over)} VNĐ
                      </span>
                    )}
                    {remaining > 0 && (
                      <span className="budget-status-tag orange">
                        {L("_REMAINING")}: {formatNumber(remaining)} VNĐ
                      </span>
                    )}
                    <span>{formatNumber(fundBudget)} VNĐ</span>
                  </span>
                </div>
              </div>
              <div className="box-body">
                <Row gutter={16} style={{ display: "flex" }}>
                  <CategoryAllocationColumn
                    title={L("BUDGET_ALLOCATION_CATEGORY_PROMOTION")}
                    name="promotionAmount"
                    inputClassName="amount-input-promo"
                    canUpdate={canUpdate}
                    loading={detailLoading}
                    items={promotionPrograms}
                    nameKey="programName"
                    totals={promotionTotals}
                  />
                  <CategoryAllocationColumn
                    title={L("BUDGET_ALLOCATION_CATEGORY_COMMISSION")}
                    name="commissionAmount"
                    inputClassName="amount-input-comm"
                    canUpdate={canUpdate}
                    loading={detailLoading}
                    items={commissionPolicies}
                    nameKey="policyName"
                    totals={commissionTotals}
                  />
                </Row>
              </div>
            </div>
          </Form>

          <div className="budget-footer-actions">
            <Button className="btn-budget-secondary" onClick={onCancel}>
              {L("BTN_CANCEL")}
            </Button>
            {canUpdate && (
              <Button
                className="btn-budget-primary"
                onClick={handleSubmit}
                loading={loading}
                disabled={!isValueValid || loading}
              >
                {L("BUDGET_ALLOCATION_MODAL_CATEGORY_BTN_SAVE")}
              </Button>
            )}
          </div>
        </Modal>
      )
    }
  )
)

export default withRouter(ModalAllocateCategories)
