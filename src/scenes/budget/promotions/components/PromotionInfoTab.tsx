import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import { L } from "@lib/abpUtility"
import { ApprovalStatus, ProgramStatusEnum } from "@lib/enum"
import { filterLabelOptions, filterOptions, formatNumber } from "@lib/helper"
import { budgetAmountMaxRules, required } from "@scenes/budget/budgetRules"
import BudgetStore from "@stores/budget/budgetStore"
import {
  Card,
  Col,
  DatePicker,
  Form,
  FormInstance,
  Input,
  Radio,
  Row,
  Select,
} from "antd"
import dayjs from "dayjs"
import { observer } from "mobx-react"
import React, { useMemo } from "react"
import BudgetScopeMapping from "../../budgetPhase/components/BudgetScopeMapping"
import { DiscountType } from "../hooks/usePromotionForm"
import { dateFormat } from "@lib/appconst"

type Props = {
  form: FormInstance
  budgetStore: BudgetStore
  // Dropdown data
  phases: any[]
  projects: any[]
  // Scope
  activeProjectId: number | undefined
  selectedBlocks: any[]
  selectedProducts: any[]
  // Discount
  discountType: DiscountType
  setDiscountType: (type: DiscountType) => void
  // Handlers
  handleTownshipChange: (value: number) => void
  handlePhaseChange: (value: string) => void
  handleProjectChange: (value: number) => void
  handleMappingChange: (blocks: any[], products: any[]) => void
  handleTotalBudgetChange: (val: string | number | null) => void
  // Detail mode
  isDetail?: boolean
  mode?: "create" | "edit" | "copy" | "detail"
  initialData?: any
  budgetTypes?: any[]
  /** allocated/used/available theo từng mã quỹ (từ GetAllocationDetailByCategory) */
  availabilityMap?: { [code: string]: any }
  isScopeLoading?: boolean
}

const PromotionInfoTab: React.FC<Props> = ({
  form,
  budgetStore,
  phases,
  projects,
  activeProjectId,
  selectedBlocks,
  selectedProducts,
  discountType,
  setDiscountType,
  handleTownshipChange,
  handlePhaseChange,
  handleProjectChange,
  handleMappingChange,
  handleTotalBudgetChange,
  isDetail = false,
  mode = "create",
  initialData,
  budgetTypes = [],
  availabilityMap,
  isScopeLoading = false,
}) => {
  const townshipId = form.getFieldValue("townshipId")

  // Tổng khả dụng có thể nhập cho totalBudget = tổng "available" (allocated - used) của
  // từng quỹ theo availabilityMap. Quỹ chưa load xong dữ liệu thì tạm dùng commissionAmount.
  const totalPromotionBudget = useMemo(
    () =>
      (budgetTypes || []).reduce((sum: number, t: any) => {
        const usage = availabilityMap?.[t.code]
        const limit = usage?.loaded ? usage.available : Number(t.commissionAmount) || 0
        return sum + (Number(limit) || 0)
      }, 0),
    [budgetTypes, availabilityMap]
  )

  const labelStyle: React.CSSProperties = {
    color: "#8c8c8c",
    fontSize: 10,
    fontWeight: 600,
    textTransform: "uppercase",
    marginBottom: 4,
    letterSpacing: "0.5px",
  }

  const valueStyle: React.CSSProperties = {
    color: "#262626",
    fontSize: 13,
    fontWeight: 600,
  }

  const renderDetailCard = () => {
    const townshipName = initialData?.townshipName || "--"
    const phase = phases?.find(
      (p: any) =>
        p.id === initialData?.phaseId || p.phaseId === initialData?.phaseId
    )
    const phaseName = phase
      ? phase.phaseName || phase.name
      : initialData?.phaseName || "--"
    const programName = initialData?.programName || "--"
    const totalBudgetStr = `${(initialData?.totalBudget || 0).toLocaleString(
      "vi-VN"
    )} VNĐ`
    const startDate = initialData?.startDate
      ? dayjs(initialData.startDate).format("DD/MM/YYYY")
      : "--"
    const endDate = initialData?.endDate
      ? dayjs(initialData.endDate).format("DD/MM/YYYY")
      : "--"
    const giftName = initialData?.giftName || "--"
    const quota = initialData?.quota ?? "--"
    const description = initialData?.description || "--"
    const promotionType = (budgetStore.budgetPromotionTypes || []).find(
      (pt: any) => pt.id === initialData?.promotionTypeId
    )
    const promotionTypeName = promotionType?.name || initialData?.promotionTypeName || "--"

    let discountDisplay = "--"
    if (initialData?.discountRate) {
      discountDisplay = `${initialData.discountRate}%`
    } else if (initialData?.cashAmount) {
      discountDisplay = `${initialData.cashAmount.toLocaleString("vi-VN")} VNĐ`
    }

    let approvalStatusTag: React.ReactNode = null
    switch (initialData?.approvalStatus) {
      case ApprovalStatus.Draft:
        approvalStatusTag = (
          <span className="budget-status-tag gray none-border">
            {L("PROMOTIONS_STATUS_DRAFT")}
          </span>
        )
        break
      case ApprovalStatus.PendingApproval:
        approvalStatusTag = (
          <span className="budget-status-tag orange none-border">
            {L("PROMOTIONS_STATUS_PENDING")}
          </span>
        )
        break
      case ApprovalStatus.Approved:
        approvalStatusTag = (
          <span className="budget-status-tag green none-border">
            {L("PROMOTIONS_STATUS_APPROVED")}
          </span>
        )
        break
      case ApprovalStatus.Rejected:
        approvalStatusTag = (
          <span className="budget-status-tag red none-border">
            {L("PROMOTIONS_STATUS_REJECTED")}
          </span>
        )
        break
    }

    let activeStatusTag: React.ReactNode = null
    switch (initialData?.operationalStatus) {
      case ProgramStatusEnum.Active:
        activeStatusTag = (
          <span className="budget-status-tag green none-border">
            {L("PROMOTIONS_ACTIVE_STATUS_ACTIVE")}
          </span>
        )
        break
      case ProgramStatusEnum.Closed:
        activeStatusTag = (
          <span className="budget-status-tag red none-border">
            {L("PROMOTIONS_ACTIVE_STATUS_CLOSED")}
          </span>
        )
        break
      case ProgramStatusEnum.Draft:
        activeStatusTag = (
          <span className="budget-status-tag gray none-border">
            {L("PROMOTIONS_ACTIVE_STATUS_DRAFT")}
          </span>
        )
        break
    }

    return (
      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <span
            style={{
              borderLeft: "4px solid #b32424",
              paddingLeft: "8px",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            {L("PROMOTIONS_TAB_INFO")}
          </span>
        </div>
        <Row gutter={[24, 16]}>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_COL_TOWNSHIP")}</div>
            <div style={valueStyle}>{townshipName}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_COL_PHASE")}</div>
            <div style={valueStyle}>{phaseName}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROGRAM_NAME")}</div>
            <div style={valueStyle}>{programName}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_LABEL_GIFT_NAME")}</div>
            <div style={valueStyle}>{giftName}</div>
          </Col>

          <Col span={12}>
            <div style={labelStyle}>{L("START_DATE")}</div>
            <div style={valueStyle}>{startDate}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("END_DATE")}</div>
            <div style={valueStyle}>{endDate}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_LABEL_DISCOUNT")}</div>
            <div style={valueStyle}>{discountDisplay}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_LABEL_QUOTA")}</div>
            <div style={valueStyle}>{quota}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTION_TYPE")}</div>
            <div style={valueStyle}>{promotionTypeName}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_LABEL_TOTAL_BUDGET")}</div>
            <div style={{ ...valueStyle, color: "#b32424", fontSize: 14 }}>
              {totalBudgetStr}
            </div>
          </Col>

          <Col span={12}>
            <div style={labelStyle}>
              {L("PROMOTIONS_FILTER_STATUS_APPROVAL")}
            </div>
            <div style={{ marginTop: 4 }}>{approvalStatusTag}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_FILTER_STATUS_ACTIVE")}</div>
            <div style={{ marginTop: 4 }}>{activeStatusTag}</div>
          </Col>
          <Col span={24}>
            <div style={labelStyle}>{L("DESCRIPTION")}</div>
            <div style={valueStyle}>{description}</div>
          </Col>
        </Row>
      </Card>
    )
  }

  const renderScopeCard = () => {
    let projectTags: string[] = []
    if (initialData?.projectId) {
      // Resolve project name: prefer from projects list passed as prop, fallback to initialData.projectName
      const proj = (projects || []).find(
        (p: any) => p.id === initialData.projectId
      )
      const projName = proj
        ? proj.name || proj.projectName
        : initialData?.projectName || String(initialData.projectId)
      projectTags = [projName]
    }
    const towerTags = (selectedBlocks || []).map(
      (b: any) => b.description || b.name || String(b.Ma) || ""
    )
    const productTags = (selectedProducts || []).map(
      (p: any) => p.Ten || p.name || String(p.Ma) || ""
    )

    const tagStyle: React.CSSProperties = {
      fontWeight: 600,
      padding: "4px 12px",
      fontSize: "12px",
      margin: 0,
      borderRadius: 6,
      background: "#e6f4ff",
      color: "#1677ff",
      border: "1px solid #91caff",
      display: "inline-block",
    }

    const emptyTagStyle: React.CSSProperties = {
      backgroundColor: "#f5f5f5",
      color: "#8c8c8c",
      border: "1px solid #d9d9d9",
      fontStyle: "italic",
      borderRadius: 6,
      padding: "4px 12px",
      fontSize: "12px",
      margin: 0,
      display: "inline-block",
    }

    return (
      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <span
            style={{
              borderLeft: "4px solid #b32424",
              paddingLeft: "8px",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            {L("PROMOTIONS_TAB_SCOPE")}
          </span>
        </div>
        <Row gutter={[24, 20]}>
          <Col span={24}>
            <div style={labelStyle}>PROJECT</div>
            <div
              style={{
                marginTop: 8,
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              {projectTags.length > 0 ? (
                projectTags.map((name, idx) => (
                  <span key={idx} style={tagStyle}>
                    {name}
                  </span>
                ))
              ) : (
                <span style={{ color: "#bfbfbf", fontStyle: "italic" }}>
                  --
                </span>
              )}
            </div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>TOWER</div>
            <div
              style={{
                marginTop: 8,
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              {towerTags.length > 0 ? (
                towerTags.map((name, idx) => (
                  <span key={idx} style={tagStyle}>
                    {name}
                  </span>
                ))
              ) : (
                <span style={emptyTagStyle}>
                  {L("PROMOTIONS_PLACEHOLDER_TOWER")}
                </span>
              )}
            </div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>
              {L("BOOKING_KS_LIST_PRODUCT").toUpperCase()}
            </div>
            <div
              style={{
                marginTop: 8,
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              {productTags.length > 0 ? (
                productTags.map((name, idx) => (
                  <span key={idx} style={tagStyle}>
                    {name}
                  </span>
                ))
              ) : (
                <span style={emptyTagStyle}>
                  {L("PROMOTIONS_PLACEHOLDER_UNIT")}
                </span>
              )}
            </div>
          </Col>
        </Row>
      </Card>
    )
  }

  if (isDetail) {
    return (
      <>
        {renderDetailCard()}
        {renderScopeCard()}
      </>
    )
  }

  return (
    <>
      {/* ── Info card ─────────────────────────────────────────────────── */}
      <Card style={{ marginBottom: 16 }}>
        <Col span={24} style={{ marginBottom: 16 }}>
          <span
            style={{
              borderLeft: "4px solid #b32424",
              paddingLeft: "8px",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            {L("PROMOTIONS_TAB_INFO")}
          </span>
        </Col>

        <Row gutter={16}>
          {/* Township */}
          <Col span={12}>
            <Form.Item
              label={L("BUDGET_MODAL_TOWNSHIP")}
              name="townshipId"
              rules={[required()]}
            >
              <Select
                placeholder={L("BUDGET_MODAL_TOWNSHIP_PLACEHOLDER")}
                onChange={handleTownshipChange}
                showSearch
                filterOption={filterLabelOptions}
                disabled={mode !== "create"}
                options={(budgetStore.listTownship || []).map((t: any) => ({
                  label: t.name,
                  value: t.id,
                }))}
              />
            </Form.Item>
          </Col>

          {/* Phase */}
          <Col span={12}>
            <Form.Item
              label={L("PHASE_DETAIL_TITLE")}
              name="phaseId"
              rules={[required()]}
            >
              <Select
                placeholder={L("PHASE_SELECT_TOWNSHIP")}
                onChange={handlePhaseChange}
                showSearch
                filterOption={filterLabelOptions}
                disabled={mode !== "create"}
                options={phases.map((p: any) => ({
                  label: p.phaseName || p.name,
                  value: p.phaseId || p.id,
                }))}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          {/* Program name */}
          <Col span={12}>
            <Form.Item
              label={L("PROGRAM_NAME")}
              name="programName"
              rules={[required()]}
            >
              <Input placeholder={L("ENTER_PROGRAM_NAME")} />
            </Form.Item>
          </Col>
          {/* Gift name */}
          <Col span={12}>
            <Form.Item label={L("PROMOTIONS_LABEL_GIFT_NAME")} name="giftName">
              <Input placeholder={L("PROMOTIONS_PLACEHOLDER_GIFT_NAME")} />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          {/* Start date */}
          <Col span={12}>
            <Form.Item
              label={L("START_DATE")}
              name="startDate"
              rules={[required()]}
            >
              <DatePicker
                style={{ width: "100%" }}
                format={dateFormat}
                disabledDate={(current) => {
                  const endDate = form.getFieldValue("endDate")
                  return endDate ? current > endDate.endOf("day") : false
                }}
              />
            </Form.Item>
          </Col>
          {/* End date */}
          <Col span={12}>
            <Form.Item
              label={L("END_DATE")}
              name="endDate"
              rules={[required()]}
            >
              <DatePicker
                style={{ width: "100%" }}
                format={dateFormat}
                disabledDate={(current) => {
                  const startDate = form.getFieldValue("startDate")
                  return startDate ? current < startDate.startOf("day") : false
                }}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16} align="bottom">
          {/* Discount type + value */}
          <Col span={12}>
            <div style={{ marginBottom: 4 }}>
              <Radio.Group
                value={discountType}
                onChange={(e) => {
                  const type = e.target.value as DiscountType
                  setDiscountType(type)
                  form.setFieldsValue(
                    type === "percentage"
                      ? { cashAmount: undefined }
                      : { discountRate: undefined }
                  )
                }}
              >
                <Radio value="percentage">
                  {L("PROMOTIONS_LABEL_DISCOUNT_RATE")}
                </Radio>
                <Radio value="cash">{L("PROMOTIONS_LABEL_CASH_AMOUNT")}</Radio>
              </Radio.Group>
            </div>
            {discountType === "percentage" ? (
              <Form.Item name="discountRate" rules={[required()]}>
                <BudgetInputNumber
                  inputVariant="percentage"
                  maxDecimals={14}
                  max={100}
                  placeholder={L("PROMOTIONS_LABEL_DISCOUNT_RATE")}
                />
              </Form.Item>
            ) : (
              <Form.Item name="cashAmount" rules={[required()]}>
                <BudgetInputNumber
                  placeholder={L("PROMOTIONS_LABEL_CASH_AMOUNT")}
                />
              </Form.Item>
            )}
          </Col>
          <Col span={12}>
            <Form.Item
              label={L("PROMOTION_TYPE")}
              name="promotionTypeId"
              rules={[required()]}
            >
              <Select
                placeholder={L("PLACEHOLER_PROMOTION_TYPE")}
                // onChange={handlePhaseChange}
                showSearch
                filterOption={filterLabelOptions}
              // disabled={mode !== "create"}
              >
                {(budgetStore.budgetPromotionTypes || []).map((pt: any) => (
                  <Select.Option key={pt.id} value={pt.id} label={pt.name}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                        alignItems: "center",
                        width: "100%",
                      }}
                    >
                      <span>{pt.name}</span>
                      {pt.isVerify && (
                        <span className="select-status-tag w-fit">
                          {L("COL_IS_VERIFY")}
                        </span>
                      )}
                    </div>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          {/* Quota */}
          <Col span={12}>
            <Form.Item
              label={L("PROMOTIONS_LABEL_QUOTA")}
              name="quota"
              rules={[required()]}
            >
              <BudgetInputNumber addonAfter={null} style={{ width: "100%" }} />
            </Form.Item>
          </Col>
          {/* Total budget */}
          <Col span={12}>
            <Form.Item
              label={L("PROMOTIONS_LABEL_TOTAL_BUDGET")}
              name="totalBudget"
              rules={budgetAmountMaxRules(totalPromotionBudget)}
              extra={
                <span style={{ color: "#bfbfbf", fontSize: "11px" }}>
                  {L("PROMOTIONS_HELPER_BUDGET_MIN")}
                </span>
              }
            >
              <BudgetInputNumber
                placeholder={
                  totalPromotionBudget
                    ? L(
                      "TOTAL_BUDGET_PROMOTION_MAX_{0}",
                      formatNumber(totalPromotionBudget)
                    )
                    : L("CHOOSE_PHASE_TO_KNOW")
                }
                onChange={handleTotalBudgetChange}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item label={L("DESCRIPTION")} name="description">
              <Input.TextArea
                rows={3}
                placeholder={L("COMMISSION_DESCRIPTION")}
              />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      {/* ── Scope card ────────────────────────────────────────────────── */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 16 }}>
          <span
            style={{
              borderLeft: "4px solid #b32424",
              paddingLeft: "8px",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            {L("PROMOTIONS_TAB_SCOPE")}
          </span>
        </div>

        {/* Project selector */}
        <Form.Item
          label={L("PHASE_MODAL_PROJECT")}
          name="projectId"
          rules={[required(L("PHASE_MODAL_PROJECT_REQUIRED"))]}
        >
          <Select
            placeholder={L("PHASE_MODAL_PROJECT_PLACEHOLDER")}
            onChange={handleProjectChange}
            allowClear
            showSearch
            filterOption={filterOptions}
            disabled={!townshipId}
            options={(projects || []).map((p: any) => ({
              label: p.name,
              value: p.id,
            }))}
          />
        </Form.Item>

        <BudgetScopeMapping
          projectId={activeProjectId}
          selectedBlocks={selectedBlocks}
          selectedProducts={selectedProducts}
          onChange={handleMappingChange}
          loading={isScopeLoading}
        />
      </Card>
    </>
  )
}

export default observer(PromotionInfoTab)
