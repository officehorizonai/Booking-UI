import React, { useMemo } from "react"
import { Form, Card, Row, Col, Select, Input, FormInstance } from "antd"
import BudgetInputNumber from "@components/FormItem/BudgetInputNumber"
import { L } from "@lib/abpUtility"
import { ApprovalStatus, ProgramStatusEnum } from "@lib/enum"
import BudgetAllocationCard from "../../components/BudgetAllocationCard"
import BudgetStore from "@stores/budget/budgetStore"
import { filterLabelOptions, formatNumber, } from "@lib/helper"
import { required, nameMax256, budgetAmountMaxRules } from "@scenes/budget/budgetRules"

type Props = {
  form: FormInstance
  isDetail: boolean
  mode: "create" | "edit" | "copy" | "detail"
  phases: any[]
  handleTownshipChange: (value: number) => void
  handlePhaseChange: (value: string) => void
  budgetTypes: any[]
  amounts: { [code: string]: string | number }
  totalBudget: number
  handleAmountChange: (code: string, value: string | number | null) => void
  handleTotalBudgetChange: (val: string | number | null) => void
  initialData?: any
  budgetStore: BudgetStore
  availabilityMap?: { [code: string]: any }
}

const CommissionInfoTab: React.FC<Props> = ({
  form,
  isDetail,
  mode,
  phases,
  handleTownshipChange,
  handlePhaseChange,
  budgetTypes,
  budgetStore,
  amounts,
  totalBudget,
  handleAmountChange,
  handleTotalBudgetChange,
  initialData,
  availabilityMap,
}) => {
  // Tổng khả dụng có thể nhập cho totalBudget = tổng "available" (allocated - used) của
  // từng quỹ theo availabilityMap. Quỹ chưa load xong dữ liệu thì tạm dùng commissionAmount.
  const totalAvailableBudget = useMemo(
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

    const phase = phases?.find((p: any) => p.id === initialData?.phaseId)
    const phaseName = phase ? phase.phaseName : (initialData?.phaseName || "--")

    const programName = initialData?.policyName || initialData?.programName || "--"
    const totalBudgetStr = `${(initialData?.totalBudget || 0).toLocaleString("vi-VN")} VNĐ`

    // Determine approval status display
    let approvalStatusTag: React.ReactNode = null
    const displayApprovalStatus = initialData?.approvalStatus
    switch (displayApprovalStatus) {
      case ApprovalStatus.Draft:
        approvalStatusTag = <span className="budget-status-tag gray none-border">{L("PROMOTIONS_STATUS_DRAFT")}</span>
        break;
      case ApprovalStatus.PendingApproval:
        approvalStatusTag = <span className="budget-status-tag orange none-border">{L("PROMOTIONS_STATUS_PENDING")}</span>
        break;
      case ApprovalStatus.Approved:
        approvalStatusTag = <span className="budget-status-tag green none-border">
          {L("PROMOTIONS_STATUS_APPROVED")}
        </span>
        break;
      case ApprovalStatus.Rejected:
        approvalStatusTag = (
          <span className="budget-status-tag red none-border">
            {L("PROMOTIONS_STATUS_REJECTED")}
          </span>
        )
        break;
    }


    // Determine active status display
    let activeStatusTag: React.ReactNode = null
    const activeStatus = initialData?.operationalStatus
    switch (activeStatus) {
      case ProgramStatusEnum.Active:
        activeStatusTag = <span className="budget-status-tag green none-border">
          {L("PROMOTIONS_ACTIVE_STATUS_ACTIVE")}
        </span>
        break;
      case ProgramStatusEnum.Closed:
        activeStatusTag = (
          <span className="budget-status-tag red none-border">
            {L("PROMOTIONS_ACTIVE_STATUS_CLOSED")}
          </span>
        )
        break;
      case ProgramStatusEnum.Draft:
        activeStatusTag = (
          <span className="budget-status-tag gray none-border">
            {L("PROMOTIONS_ACTIVE_STATUS_DRAFT")}
          </span>
        )
        break;
    }



    return (
      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 20 }}>
          <span style={{ borderLeft: "4px solid #b32424", paddingLeft: "8px", fontWeight: "bold", fontSize: 16 }}>
            {L("COMMISSION_TAB_POLICY_INFO")}
          </span>
        </div>
        <Row gutter={[24, 20]}>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_COL_TOWNSHIP")}</div>
            <div style={valueStyle}>{townshipName}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_COL_PHASE")}</div>
            <div style={valueStyle}>{phaseName}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("BUDGET_COMMISSION_NAME_LABEL")}</div>
            <div style={valueStyle}>{programName}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_LABEL_TOTAL_BUDGET")}</div>
            <div style={{ ...valueStyle, color: "#b32424", fontSize: 14 }}>{totalBudgetStr}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_FILTER_STATUS_APPROVAL")}</div>
            <div style={{ marginTop: 4 }}>{approvalStatusTag}</div>
          </Col>
          <Col span={12}>
            <div style={labelStyle}>{L("PROMOTIONS_FILTER_STATUS_ACTIVE")}</div>
            <div style={{ marginTop: 4 }}>{activeStatusTag}</div>
          </Col>
        </Row>
      </Card>
    )
  }

  return (
    <>
      {isDetail ? renderDetailCard() : (
        <Card style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={24} style={{ marginBottom: 16 }}>
              <span style={{ borderLeft: "4px solid #b32424", paddingLeft: "8px", fontWeight: "bold", fontSize: 16 }}>
                {L("COMMISSION_TAB_POLICY_INFO")}
              </span>
            </Col>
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
                  disabled={mode !== 'create'}
                  filterOption={filterLabelOptions}
                  options={(budgetStore.listTownship || []).map((t: any) => ({
                    label: t.name,
                    value: t.id,
                  }))}
                />
              </Form.Item>
            </Col>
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
                  disabled={mode !== 'create'}
                  filterOption={filterLabelOptions}
                  options={phases.map((p: any) => ({
                    label: p.phaseName,
                    value: p.id,
                    disabled: p.disabled
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label={L("BUDGET_COMMISSION_NAME_LABEL")}
                name="policyName"
                rules={[required(), nameMax256()]}
              >
                <Input placeholder={L("REQUIRED_MAX_{0}", 256)} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                label={L("PROMOTIONS_LABEL_TOTAL_BUDGET")}
                name="totalBudget"
                rules={budgetAmountMaxRules(totalAvailableBudget, { maxMsg: L("TOTAL_BUDGET_COMMISSION_MAX_{0}", formatNumber(totalAvailableBudget)) })}
                extra={
                  <span style={{ color: "#bfbfbf", fontSize: 11 }}>
                    {L("REQUIRED_UPPER_{0}", 0)}
                  </span>
                }
              >
                <BudgetInputNumber
                  placeholder={totalAvailableBudget ? L("TOTAL_BUDGET_COMMISSION_MAX_{0}", formatNumber(totalAvailableBudget)) : L("CHOOSE_PHASE_TO_KNOW")}
                  onChange={handleTotalBudgetChange}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      )}

      {/* Card 2: Phân bổ quỹ */}
      <BudgetAllocationCard
        budgetTypes={budgetTypes}
        amounts={amounts}
        totalBudget={totalBudget}
        isDetail={isDetail}
        mode={mode}
        handleAmountChange={handleAmountChange}
        availabilityMap={availabilityMap}
      />
    </>
  )
}

export default CommissionInfoTab
