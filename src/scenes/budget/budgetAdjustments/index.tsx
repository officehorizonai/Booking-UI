import { CheckOutlined, CloseOutlined, ClockCircleOutlined, FileTextOutlined, PlusOutlined } from "@ant-design/icons"
import { isGranted, L } from "@lib/abpUtility"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Row, Select, Table } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"

import "../budget.less"
import ModalDetailAdjustment from "./components/ModalDetailAdjustment"
import ModalRequestAdjustment from "./components/ModalRequestAdjustment"
import DataTableBudget from "@components/DataTable/DataTableBudget"
import BudgetSummaryCard from "../components/BudgetSummaryCard"
import ModalConfirmAdjustment from "./components/ModalConfirmAdjustment"
import { AdjustmentStatusEnum, AdjustmentTypeEnum, BudgetPhaseStatusEnum } from "@lib/enum"
import { formatNumber, renderDateTime, filterOptions } from "@lib/helper"
import budgetService from "@services/budget/budgetService"
import { appPermissions } from "@lib/appconst"

type IProps = {
  budgetStore: BudgetStore
}

const BudgetAdjustments = inject(Stores.BudgetStore)(
  observer(({ budgetStore }: IProps) => {
    const [createVisible, setCreateVisible] = useState(false)
    const [createType, setCreateType] = useState<AdjustmentTypeEnum.Township | AdjustmentTypeEnum.Phase>(AdjustmentTypeEnum.Township)
    const [detailVisible, setDetailVisible] = useState(false)
    const [selectedRequest, setSelectedRequest] = useState<any>(undefined)
    const [approveModalVisible, setApproveModalVisible] = useState(false)
    const [rejectModalVisible, setRejectModalVisible] = useState(false)

    // Filtering states
    const [activeTab, setActiveTab] = useState<"All" | AdjustmentTypeEnum.Township | AdjustmentTypeEnum.Phase>("All")
    const [filters, setFilters] = useState<any>({
      status: undefined,
      townshipId: undefined,
      phaseId: undefined
    })
    const [phaseList, setPhaseList] = useState<any[]>([])

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)

    useEffect(() => {
      budgetStore.getTownShips()
    }, [])

    useEffect(() => {
      if (filters.townshipId) {
        budgetService.getPhases({ townshipId: filters.townshipId, maxResultCount: 1000, status: BudgetPhaseStatusEnum.Active }).then((res) => {
          setPhaseList(res?.items || [])
        })
      } else {
        setPhaseList([])
      }
    }, [filters.townshipId])

    useEffect(() => {
      setFilters((prev) => ({
        ...prev,
        townshipId: undefined,
        adjustmentType: activeTab === "All" ? undefined : activeTab,
        phaseId: undefined,
      }))
      setCurrentPage(1)
    }, [activeTab])

    useEffect(() => {
      loadData()
    }, [filters, pageSize, currentPage])

    useEffect(() => {
      getStatistics()
    }, [activeTab])

    const loadData = async () => {
      try {
        const params = {
          ...filters,
          skipCount: (currentPage - 1) * pageSize,
          maxResultCount: pageSize
        }
        await budgetStore.getRequestAdjustments(params)
      } catch (err) {
        console.error("Failed to load adjustments", err)
      }
    }
    const getStatistics = async () => {
      try {
        const params = {
          adjustmentType: activeTab === "All" ? undefined : activeTab,
        }
        await budgetStore.getStatisticsAdjustments(params)
      } catch (err) {
        console.error("Failed to load statistics", err)
      }
    }



    const handleOpenDetail = (record: any) => {
      setSelectedRequest(record)
      setDetailVisible(true)
    }

    const handleApproveInline = (record: any) => {
      setSelectedRequest(record)
      setApproveModalVisible(true)
    }

    const handleRejectInline = (record: any) => {
      setSelectedRequest(record)
      setRejectModalVisible(true)
    }

    const handleApproveConfirm = async (note: string) => {
      if (!selectedRequest) return
      await budgetStore.approveAdjustment(selectedRequest.id, { note })
      setApproveModalVisible(false)
      loadData()
    }

    const handleRejectConfirm = async (reason: string) => {
      if (!selectedRequest) return
      await budgetStore.rejectAdjustment(selectedRequest.id, { reason })
      setRejectModalVisible(false)
      loadData()
    }

    // Table column configs
    const columns = [
      {
        title: "#",
        key: "indexStr",
        render: (_: any, __: any, index: number) => {
          const idx = index + 1
          return idx
        }
      },
      {
        title: L("BUDGET_ADJ_TABLE_TYPE"),
        dataIndex: "adjustmentType",
        key: "adjustmentType",
        hidden: activeTab === "All" ? false : true,
        render: (adjustmentType: any) => (
          <span className={`budget-status-tag none-border ${adjustmentType === AdjustmentTypeEnum.Phase ? "blue" : "gray"} `} style={{ fontWeight: 600 }}>
            {adjustmentType === AdjustmentTypeEnum.Phase ? L("BUDGET_DETAIL_PHASE") : L("BUDGET_MODAL_TOWNSHIP")}
          </span>
        )
      },
      {
        title: L("BUDGET_ADJ_CODE"),
        key: "code",
        dataIndex: "code",
        render: (code: any) => code
      },
      {
        title: L("PHASE_MODAL_TOWNSHIP"),
        dataIndex: "townshipName",
        key: "townshipName",
        hidden: activeTab === AdjustmentTypeEnum.Phase ? false : true,
        render: (text: string) => {
          return <span  >{text}</span>
        }
      },
      {
        title: L("BUDGET_ADJ_TABLE_TARGET"),
        dataIndex: "targetName",
        key: "targetName",
        render: (text: string, record: any) => {
          return <span >{text || record.phaseName || record.townshipName}</span>
        }
      },
      {
        title: L("BUDGET_ADJ_TABLE_OLD_VAL"),
        dataIndex: "oldValue",
        key: "oldValue",
        align: "right" as const,
        render: (val: number) => formatNumber(val)
      },
      {
        title: L("BUDGET_ADJ_TABLE_NEW_VAL"),
        dataIndex: "newValue",
        key: "newValue",
        align: "right" as const,
        render: (val: number) => formatNumber(val)
      },
      {
        title: L("BUDGET_ADJ_TABLE_DIFF"),
        dataIndex: "difference",
        key: "difference",
        align: "right" as const,
        render: (difference: any) => {
          const isIncrease = difference > 0
          const isZero = difference === 0
          return (
            <span className={`diff-value ${isZero ? "zero" : isIncrease ? "positive" : "negative"}`}>
              {isZero ? "0" : isIncrease ? `+${formatNumber(difference)}` : `${formatNumber(difference)}`}
            </span>
          )
        }
      },
      {
        title: L("BUDGET_ADJ_TABLE_STATUS"),
        dataIndex: "status",
        key: "status",
        align: "center" as const,
        render: (status: any) => {
          switch (status) {
            case AdjustmentStatusEnum.Confirmed:
              return <span className="budget-status-tag green">● {L("BUDGET_ADJ_SUMMARY_APPROVED")}</span>
            case AdjustmentStatusEnum.Rejected:
              return <span className="budget-status-tag red">● {L("BUDGET_ADJ_SUMMARY_REJECTED")}</span>
            case AdjustmentStatusEnum.WaitingApproval:
              return <span className="budget-status-tag orange">● {L("BUDGET_ADJ_SUMMARY_WAITING_APPROVE")}</span>
            default:
              return <span className="budget-status-tag orange">● {L("BUDGET_ADJ_SUMMARY_PENDING")}</span>
          }
        }
      },
      {
        title: L("BUDGET_ADJ_TABLE_DATE"),
        dataIndex: "createdDate",
        key: "createdDate",
        render: (val) => <span  >{renderDateTime(val)}</span>,
      },
      {
        title: L("BUDGET_ADJ_TABLE_ACTIONS"),
        key: "actions",
        fixed: "right" as const,
        width: 200,
        render: (_: any, record: any) => {
          const isPending = [AdjustmentStatusEnum.Pending, AdjustmentStatusEnum.WaitingApproval].includes(record.status)
          return (
            <div style={{ display: "flex", gap: 6 }}>
              <Button
                size="small"
                className="btn-budget-blue"
                onClick={() => handleOpenDetail(record)}
              >
                {L("BUDGET_ADJ_BTN_DETAIL")}
              </Button>
              {isPending && (
                <>
                  {isGranted(appPermissions.budgetAdjustment.approve) && <Button
                    size="small"
                    className="btn-budget-green"
                    onClick={() => handleApproveInline(record)}
                  >
                    {L("BUDGET_ADJ_BTN_APPROVE")}
                  </Button>}
                  {isGranted(appPermissions.budgetAdjustment.reject) && <Button
                    size="small"
                    className="btn-budget-red"
                    onClick={() => handleRejectInline(record)}
                  >
                    {L("BUDGET_ADJ_BTN_REJECT")}
                  </Button>}
                </>
              )}
            </div>
          )
        }
      }
    ]

    const handlePaginationChange = (pageConfig: any) => {
      setCurrentPage(pageConfig.current)
      setPageSize(pageConfig.pageSize)
    }

    const { requestAdjustments, statisticsAdjustments } = budgetStore
    let totalSub = 'BUDGET_ADJ_SUMMARY_TOTAL_SUB'
    switch (activeTab) {
      case "All": totalSub = 'BUDGET_ADJ_SUMMARY_TOTAL_SUB'
        break
      case AdjustmentTypeEnum.Township: totalSub = 'BUDGET_SUMMARY_TOTAL_SUB'
        break
      case AdjustmentTypeEnum.Phase: totalSub = 'BUDGET_ALLOCATION_CARD_SUB'
        break
    }
    return (
      <div className="budget-page">
        {/* Header */}
        <div className="budget-header">
          <span className="budget-title">{L("BUDGET_ADJ_PAGE_TITLE")}</span>
        </div>

        {/* Summary Cards */}
        <Row gutter={16} className="budget-summary">
          <Col span={6}>
            <BudgetSummaryCard
              title={L("BUDGET_ADJ_SUMMARY_TOTAL")}
              value={statisticsAdjustments?.totalRequests}
              sub={L(totalSub)}
              color0="#F0F6FF"
              color60="#DBEAFE"
              color="#BFDBFE"
              borderColor="rgba(29, 111, 184, 0.18)"
              textColor="#1D6FB8"
              valueColor="#1E40AF"
              iconGradient="linear-gradient(135deg, #60A5FA 0%, #1D6FB8 100%)"
              iconShadow="0px 3px 10px rgba(29, 111, 184, 0.35)"
              accentGradient="linear-gradient(180deg, #60A5FA 0%, #1D6FB8 100%)"
              icon={<FileTextOutlined style={{ color: '#ffffff', fontSize: 18 }} />}
            />
          </Col>

          <Col span={6}>
            <BudgetSummaryCard
              title={L("BUDGET_ADJ_SUMMARY_PENDING")}
              value={statisticsAdjustments?.pendingCount}

              sub={L("BUDGET_ADJ_SUMMARY_PENDING_SUB")}
              color0="#FFFBEB"
              color60="#FEF3C7"
              color="#FDE68A"
              borderColor="rgba(217, 119, 6, 0.18)"
              textColor="#D97706"
              valueColor="#92400E"
              iconGradient="linear-gradient(135deg, #FBBF24 0%, #D97706 100%)"
              iconShadow="0px 3px 10px rgba(217, 119, 6, 0.35)"
              accentGradient="linear-gradient(180deg, #FBBF24 0%, #D97706 100%)"
              icon={<ClockCircleOutlined style={{ color: '#ffffff', fontSize: 18 }} />}
            />
          </Col>

          <Col span={6}>
            <BudgetSummaryCard
              title={L("BUDGET_ADJ_SUMMARY_APPROVED")}
              value={statisticsAdjustments?.approvedCount}
              sub={`${L("BUDGET_ADJ_SUMMARY_APPROVED_SUB")} ${statisticsAdjustments?.approvalRate?.toFixed(2)}%`}
              color0="#F0FDF4"
              color60="#DCFCE7"
              color="#BBF7D0"
              borderColor="rgba(16, 120, 64, 0.18)"
              textColor="#059669"
              valueColor="#065F46"
              iconGradient="linear-gradient(135deg, #34D399 0%, #059669 100%)"
              iconShadow="0px 3px 10px rgba(16, 185, 129, 0.35)"
              accentGradient="linear-gradient(180deg, #34D399 0%, #059669 100%)"
              icon={<CheckOutlined style={{ color: '#ffffff', fontSize: 18 }} />}
            />
          </Col>

          <Col span={6}>
            <BudgetSummaryCard
              title={L("BUDGET_ADJ_SUMMARY_REJECTED")}
              value={statisticsAdjustments?.rejectedCount}
              sub={L("BUDGET_ADJ_SUMMARY_REJECTED_SUB")}
              color0="#FFF5F5"
              color60="#FEE2E2"
              color="#FECACA"
              borderColor="rgba(185, 28, 28, 0.18)"
              textColor="#DC2626"
              valueColor="#991B1B"
              iconGradient="linear-gradient(135deg, #F87171 0%, #DC2626 100%)"
              iconShadow="0px 3px 10px rgba(220, 38, 38, 0.35)"
              accentGradient="linear-gradient(180deg, #F87171 0%, #DC2626 100%)"
              icon={<CloseOutlined style={{ color: '#ffffff', fontSize: 18 }} />}
            />
          </Col>
        </Row>

        {/* Tab switch segmented control */}
        <div className="budget-tab-container">
          <span
            className={`tab-item ${activeTab === "All" ? "active" : ""}`}
            onClick={() => setActiveTab("All")}
          >
            {L("BUDGET_ADJ_TAB_ALL")}
          </span>
          <span
            className={`tab-item ${activeTab === AdjustmentTypeEnum.Township ? "active" : ""}`}
            onClick={() => setActiveTab(AdjustmentTypeEnum.Township)}
          >
            {L("BUDGET_ADJ_TAB_TOWNSHIP")}
          </span>
          <span
            className={`tab-item ${activeTab === AdjustmentTypeEnum.Phase ? "active" : ""}`}
            onClick={() => setActiveTab(AdjustmentTypeEnum.Phase)}
          >
            {L("BUDGET_ADJ_TAB_PHASE")}
          </span>
        </div>

        {/* Filter bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <Select
              style={{ width: 180 }}
              placeholder={L("BUDGET_ADJ_FILTER_ALL_STATUS")}
              value={filters.status}
              onChange={(value) => setFilters({ ...filters, status: value })}
              allowClear
            >
              <Select.Option value={AdjustmentStatusEnum.Pending}>{L("BUDGET_ADJ_SUMMARY_PENDING")}</Select.Option>
              <Select.Option value={AdjustmentStatusEnum.Confirmed}>{L("BUDGET_ADJ_SUMMARY_APPROVED")}</Select.Option>
              <Select.Option value={AdjustmentStatusEnum.Rejected}>{L("BUDGET_ADJ_SUMMARY_REJECTED")}</Select.Option>
            </Select>

            {(activeTab === AdjustmentTypeEnum.Township || activeTab === AdjustmentTypeEnum.Phase) && (
              <Select
                style={{ width: 200 }}
                showSearch
                filterOption={filterOptions}
                placeholder={L("PHASE_SELECT_TOWNSHIP")}
                value={filters.townshipId}
                onChange={(value) => setFilters({ ...filters, townshipId: value, phaseId: undefined })}
                allowClear
                options={budgetStore.listTownship?.map((t: any) => ({
                  label: t.name,
                  value: t.id,
                }))}
              />
            )}

            {activeTab === AdjustmentTypeEnum.Phase && (
              <Select
                style={{ width: 200 }}
                showSearch
                filterOption={filterOptions}
                placeholder={L("BUDGET_ADJ_REQ_PHASE_PLACEHOLDER")}
                value={filters.phaseId}
                disabled={!filters.townshipId}
                onChange={(value) => setFilters({ ...filters, phaseId: value })}
                allowClear
                options={phaseList.map((p: any) => ({
                  label: p.phaseName || p.name || p.displayName || p.code,
                  value: p.id,
                }))}
              />
            )}
          </div>
          {isGranted(appPermissions.budgetAdjustment.create) && <div>
            {activeTab === "All" ? (
              <span></span>
            ) : activeTab === AdjustmentTypeEnum.Township ? (
              <Button
                className="btn-budget-primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setCreateType(AdjustmentTypeEnum.Township)
                  setCreateVisible(true)
                }}
              >
                {L("BUDGET_ADJ_BTN_CREATE_TOWNSHIP")}
              </Button>
            ) : (
              <Button
                className="btn-budget-primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setCreateType(AdjustmentTypeEnum.Phase)
                  setCreateVisible(true)
                }}
              >
                {L("BUDGET_ADJ_BTN_CREATE_PHASE")}
              </Button>
            )}
          </div>}
        </div>

        {/* Adjustments Table */}
        <DataTableBudget
          resizableKey="budget-adjustment"
          resizableOptions={{ minWidth: 40, maxWidth: 800 }}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: requestAdjustments?.totalCount || 0,
            onChange: handlePaginationChange,
          }}>

          <Table
            size="middle"
            rowKey={(record) => record.id ?? record.indexStr}
            columns={columns}
            dataSource={requestAdjustments?.items}
            loading={budgetStore.isLoading}
            scroll={{ x: true }}
            pagination={false}
          />
        </DataTableBudget>

        {/* Request adjustment modal */}
        <ModalRequestAdjustment
          visible={createVisible}
          onCancel={() => setCreateVisible(false)}
          onSuccess={loadData}
          initialType={createType}
        />

        {/* Detail adjustment modal */}
        <ModalDetailAdjustment
          visible={detailVisible}
          onCancel={() => {
            setDetailVisible(false)
            setSelectedRequest(undefined)
          }}
          requestId={selectedRequest?.id}
          onSuccess={loadData}
        />

        <ModalConfirmAdjustment
          type="approve"
          visible={approveModalVisible}
          onCancel={() => setApproveModalVisible(false)}
          data={selectedRequest}
          onConfirm={handleApproveConfirm}
        />

        <ModalConfirmAdjustment
          type="reject"
          visible={rejectModalVisible}
          onCancel={() => setRejectModalVisible(false)}
          data={selectedRequest}
          onConfirm={handleRejectConfirm}
        />
      </div>
    )
  })
)

export default BudgetAdjustments
