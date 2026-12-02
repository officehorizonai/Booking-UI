import { LockOutlined, PlusOutlined, CheckCircleOutlined, FileTextOutlined, SearchOutlined, HistoryOutlined } from "@ant-design/icons"
import { isGranted, L } from "@lib/abpUtility"
import { BudgetPhaseStatusEnum, PhaseAllocationStatus, PhaseTypeEnum } from "@lib/enum"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Card, Col, Empty, Pagination, Row, Select, Spin, Tooltip } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import "../budget.less"
import ModalDetailPhase from "./components/ModalDetailPhase"
import BudgetSummaryCard from "../components/BudgetSummaryCard"
import { ReactComponent as BudgetIcon } from "@assets/icons/Budget.svg"
import { filterOptions, formatNumber, renderDateTime } from "@lib/helper"
import ModalCreateEditPhase from "./components/ModalCreateEditPhase"
import ModalHistoryBudgetPhase from "./components/ModalHistoryBudgetPhase"
import { appPermissions } from "@lib/appconst"
export const getPhaseTypeName = (phaseType: any) => {
  if (phaseType === PhaseTypeEnum.Sales) return L("_SALES")
  if (phaseType === PhaseTypeEnum.Technical) return L("_TECHNICAL")
  return "--"
}
export const getPhaseStatusName = (status: any) => {
  if (status === BudgetPhaseStatusEnum.Active) return L("_ACTIVE")
  if (status === BudgetPhaseStatusEnum.Inactive) return L("_INACTIVE")
  return "--"
}
// Trạng thái phân bổ tương ứng với key dịch (theo enum PhaseAllocationStatus)
export const getPhaseAllocationStatusName = (allocationStatus: any) => {
  if (allocationStatus === PhaseAllocationStatus.FullyAllocated) return L("BUDGET_ALLOCATION_STATUS_ALLOCATED")
  if (allocationStatus === PhaseAllocationStatus.PartiallyAllocated) return L("BUDGET_ALLOCATION_STATUS_PARTIAL")
  if (allocationStatus === PhaseAllocationStatus.NotAllocated) return L("BUDGET_ALLOCATION_STATUS_PENDING")
  return "--"
}
// Trả về nhãn + màu: ưu tiên trạng thái ngừng hoạt động (deactive), còn lại theo allocationStatus
export const getPhaseAllocationStatusTag = (
  isActive: boolean,
  allocationStatus: any
): { text: string; color: "red" | "green" | "orange" | "yellow" } => {
  if (!isActive) return { text: L("_INACTIVE"), color: "red" }
  if (allocationStatus === PhaseAllocationStatus.FullyAllocated)
    return { text: L("BUDGET_ALLOCATION_STATUS_ALLOCATED"), color: "green" }
  if (allocationStatus === PhaseAllocationStatus.PartiallyAllocated)
    return { text: L("BUDGET_ALLOCATION_STATUS_PARTIAL"), color: "yellow" }
  return { text: L("BUDGET_ALLOCATION_STATUS_PENDING"), color: "orange" }
}
type Props = {
  budgetStore: BudgetStore
}

const BudgetPhasePage = inject(Stores.BudgetStore)(
  observer((props: Props) => {
    const [townshipId, setTownshipId] = useState<number | undefined>(undefined)
    const [filterType, setFilterType] = useState<string | undefined>(undefined)
    const [createModalVisible, setCreateModalVisible] = useState(false)
    const [detailModalVisible, setDetailModalVisible] = useState(false)
    const [historyModalVisible, setHistoryModalVisible] = useState(false)
    const [isDeleted, setIsDeleted] = useState(false)
    const [selectedPhase, setSelectedPhase] = useState<any>(undefined)
    const [historyPhase, setHistoryPhase] = useState<any>(undefined)
    const [filterStatus, setFilterStatus] = useState<any>(undefined)

    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)



    useEffect(() => {
      props.budgetStore.getTownShips()
    }, [])

    const fetchSummary = async () => {
      if (townshipId) {
        try {
          await props.budgetStore.getPhasesSummary({ townshipId })

        } catch (err) {
          console.error(err)
        }
      }
    }

    useEffect(() => {
      fetchSummary()
    }, [townshipId])

    useEffect(() => {
      if (townshipId) {
        props.budgetStore.getPhases({
          townshipId,
          phaseType: filterType,
          status: filterStatus,
          maxResultCount,
          skipCount,
        })
      }
    }, [townshipId, filterType, filterStatus, maxResultCount, skipCount])

    const handleTownshipChange = (value: number | undefined) => {
      setTownshipId(value)
      setFilterType(undefined)
      setFilterStatus(undefined)
      setSkipCount(0)
    }

    const handleFilterTypeChange = (value: string | undefined) => {
      setFilterType(value)
      setSkipCount(0)
    }

    const handleFilterStatusChange = (value: any) => {
      setFilterStatus(value)
      setSkipCount(0)
    }

    const handleOnChange = (page: number, pageSize?: number) => {
      const newPageSize = pageSize || maxResultCount
      setMaxResultCount(newPageSize)
      setSkipCount((page - 1) * newPageSize)
    }
    const handleOpenDetail = (phase: any) => {
      setSelectedPhase(phase)
      setDetailModalVisible(true)
      setIsDeleted(false)
    }
    const isPhaseActive = (phase: any) => phase.status === BudgetPhaseStatusEnum.Active


    const handleEdit = (phase: any) => {
      setSelectedPhase(phase)
      setCreateModalVisible(true)
      setDetailModalVisible(false)
    }

    const handleDelete = (phase: any) => {
      setSelectedPhase(phase)
      setDetailModalVisible(true)
      setIsDeleted(true)
    }

    const handleHistory = (phase: any) => {
      setHistoryPhase(phase)
      setHistoryModalVisible(true)
    }
    const handleConfirmDelete = async () => {
      await props.budgetStore.deletePhase(selectedPhase.id)
      if (townshipId) {
        props.budgetStore.getPhases({
          townshipId,
          phaseType: filterType,
          status: filterStatus,
          maxResultCount,
          skipCount,
        })
        fetchSummary()
      }
      setDetailModalVisible(false)
    }
    const { budgetStore: { listTownship, phases } } = props
    const selectedTownship = listTownship?.find((t: any) => t.id === townshipId)

    return (
      <div className="budget-page">
        {/* Header */}
        <div className="budget-header">
          <span className="budget-title">{L("PHASE_PAGE_TITLE")}</span>
          {isGranted(appPermissions.budgetPhase.create) && <Button
            className="btn-budget-primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setSelectedPhase(undefined)
              setCreateModalVisible(true)
            }}
          >
            {L("PHASE_BTN_CREATE")}
          </Button>}
        </div>

        {/* Township Selector */}
        <Card
          className="phase-township-selector"
        >
          <div className="phase-township-selector-content">
            <div>
              <span className="township-label"><BudgetIcon /> {L("BUDGET_TOWNSHIP")}: </span>
              <Select
                style={{ minWidth: 200 }}
                showSearch
                filterOption={filterOptions}
                placeholder={L("PHASE_SELECT_TOWNSHIP")}
                value={townshipId}
                onChange={handleTownshipChange}
                options={listTownship?.map((t: any) => ({
                  label: t.name,
                  value: t.id,
                }))}
              />
              <span style={{ color: "#8c8c8c", fontSize: "14px", marginLeft: "20px" }}>
                {L("BUDGET_TYPE_DEFINITIONS_SELECT_TOWNSHIP")}
              </span>
            </div>

          </div>
        </Card>

        {/* Summary Cards */}
        {townshipId && (
          <Row gutter={16} className="budget-summary">
            <Col span={8}>
              <BudgetSummaryCard
                title={L("PHASE_SUMMARY_TOTAL")}
                value={props.budgetStore.phasesSummary?.total}
                sub={L("PHASE_SUMMARY_TOTAL_SUB")}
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
            <Col span={8}>
              <BudgetSummaryCard
                title={L("PHASE_SUMMARY_ACTIVE")}
                value={props.budgetStore.phasesSummary?.activeCount}
                sub={`Sales: ${props.budgetStore.phasesSummary?.activeSalesCount} - Technical: ${props.budgetStore.phasesSummary?.activeTechnicalCount}`}
                color0="#F0FDF4"
                color60="#DCFCE7"
                color="#BBF7D0"
                borderColor="rgba(16, 120, 64, 0.18)"
                textColor="#059669"
                valueColor="#065F46"
                iconGradient="linear-gradient(135deg, #34D399 0%, #059669 100%)"
                iconShadow="0px 3px 10px rgba(16, 185, 129, 0.35)"
                accentGradient="linear-gradient(180deg, #34D399 0%, #059669 100%)"
                icon={<CheckCircleOutlined style={{ color: '#ffffff', fontSize: 18 }} />}
              />
            </Col>
            <Col span={8}>
              <BudgetSummaryCard
                title={L("PHASE_SUMMARY_LOCKED")}
                value={props.budgetStore.phasesSummary?.lockedCount}
                sub={L("PHASE_SUMMARY_LOCKED_SUB")}
                color0="#FFF5F5"
                color60="#FEE2E2"
                color="#FECACA"
                borderColor="rgba(185, 28, 28, 0.18)"
                textColor="#DC2626"
                valueColor="#991B1B"
                iconGradient="linear-gradient(135deg, #F87171 0%, #DC2626 100%)"
                iconShadow="0px 3px 10px rgba(220, 38, 38, 0.35)"
                accentGradient="linear-gradient(180deg, #F87171 0%, #DC2626 100%)"
                icon={<LockOutlined style={{ color: '#ffffff', fontSize: 18 }} />}
              />
            </Col>
          </Row>
        )}

        {/* Filters */}
        {townshipId && (
          <Card className="phase-filters"  >
            <Row gutter={16} align="middle">
              <Col flex="none">
                <span className="phase-filter-label">
                  <SearchOutlined /> {" "}
                  {L("PHASE_FILTER_TYPE")}:
                </span>
              </Col>
              <Col flex="1">
                <Select
                  style={{ width: "100%" }}
                  allowClear
                  placeholder={L("PHASE_FILTER_ALL")}
                  value={filterType}
                  onChange={handleFilterTypeChange}
                  options={[
                    { label: "Sales", value: PhaseTypeEnum.Sales },
                    { label: "Technical", value: PhaseTypeEnum.Technical },
                  ]}
                />
              </Col>
              <Col flex="1">
                <Select
                  style={{ width: "100%" }}
                  allowClear
                  placeholder={L("PHASE_FILTER_ALL_STATUS")}
                  value={filterStatus}
                  onChange={handleFilterStatusChange}
                  options={[
                    { label: getPhaseStatusName(BudgetPhaseStatusEnum.Active), value: BudgetPhaseStatusEnum.Active },
                    { label: getPhaseStatusName(BudgetPhaseStatusEnum.Inactive), value: BudgetPhaseStatusEnum.Inactive },
                  ]}
                />
              </Col>
            </Row>
          </Card>
        )}

        {/* Phase List or Empty State */}
        {!townshipId ? (
          <div className="empty-card">
            <Empty description={<span >{L("BUDGET_MODAL_TOWNSHIP_REQUIRED")}</span>} />
          </div>
        ) : (
          <Spin spinning={props.budgetStore.isLoading}>
            <div className="phase-list" style={{ minHeight: "200px" }}>
              {phases.totalCount === 0 && !props.budgetStore.isLoading ? (
                <div className="empty-card">
                  <Empty description={L("NO_DATA")} style={{ padding: "40px 0" }} />
                </div>
              ) : (
                phases?.items?.map((phase: any) => {
                  const isActive = isPhaseActive(phase)
                  const phaseTypeName = getPhaseTypeName(phase.phaseType)
                  const phaseStatusName = getPhaseStatusName(phase.status)
                  return (
                    <Card
                      key={phase.id}
                      className={`phase-item ${!isActive ? "locked" : ""}`}
                    >
                      <div className="phase-item-content">
                        <div className="phase-item-left">
                          <span className={`phase-dot ${isActive ? "active" : "locked"}`} />
                          <div className="phase-item-info">
                            <div className="phase-item-name">{phase.phaseName}</div>
                            <div className="phase-item-meta">

                              <div className={`budget-status-tag ${!isActive ? "gray none-border" : phase.phaseType === PhaseTypeEnum.Sales ? "red" : "blue"}`}>
                                {phaseTypeName}
                              </div>
                              <span className="meta-text">
                                {phase.unitCount ?? 0} units · {phase.blockCount ?? 0} {L("PHASE_DETAIL_TOWERS")}
                                {phase.createdDate && ` · ${L("BUDGET_ADJ_DETAIL_DATE_LABEL")}: ${phase.createdDate}`}
                                {phase.lockedDate && ` · ${L("_LOCK")}: ${renderDateTime(phase.lockedDate)}`}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="phase-item-right">
                          <div className="phase-item-budget">
                            <div className="budget-val">{formatNumber(phase.phaseBudget ?? 0)}</div>
                            <div className="budget-lbl">VNĐ</div>
                          </div>
                          <div
                            className={`budget-status-tag ${isActive ? "green" : "red"}`}
                          >
                            ● {phaseStatusName}
                          </div>
                          <div style={{ display: "flex", gap: 6 }}>
                            <Button className="btn-budget-blue" onClick={() => handleOpenDetail(phase)}>
                              {L("PHASE_BTN_DETAIL")}
                            </Button>
                            {isGranted(appPermissions.budgetPhase.update) &&
                              <Button className="btn-budget-orange" onClick={() => handleEdit(phase)}>
                                {L("PROMOTIONS_BTN_EDIT")}
                              </Button>}
                            {isGranted(appPermissions.budgetPhase.delete) && <Button
                              className={"btn-budget-red"}
                              onClick={() => handleDelete(phase)}
                            >
                              {L("BTN_CLEAR")}
                            </Button>}

                            <Tooltip title={L("BUDGET_HISTORY_TITLE")}>
                              <Button
                                type="text"
                                onClick={() => handleHistory(phase)}
                                icon={<HistoryOutlined
                                  style={{ color: '#FB923C' }} />}
                              />
                            </Tooltip>
                          </div>
                        </div>
                      </div>
                    </Card>
                  )
                })
              )}
              {phases.totalCount > 0 &&
                <Pagination
                  style={{ justifyContent: "flex-end" }}
                  size="small"
                  // showTotal={(total) => L("TOTAL_{0}_ITEMS", total)}
                  current={Math.floor(skipCount / maxResultCount) + 1}
                  pageSize={maxResultCount}
                  total={phases?.totalCount || 0}
                  onChange={handleOnChange}
                  showSizeChanger
                  pageSizeOptions={[10, 20, 50, 100]}
                />
              }
            </div>
          </Spin>
        )}


        <ModalCreateEditPhase
          visible={createModalVisible}
          onCancel={() => setCreateModalVisible(false)}
          initialData={selectedPhase}
          townshipId={townshipId}
          onSave={async (values) => {
            if (values.id) {
              await props.budgetStore.updatePhase(values)
            } else {
              await props.budgetStore.createPhase(values)
            }
            setCreateModalVisible(false)
            if (townshipId === values.townshipId) {
              props.budgetStore.getPhases({
                townshipId: values.townshipId,
                phaseType: filterType,
                status: filterStatus,
                maxResultCount,
                skipCount,
              })
              fetchSummary()
            } else {
              handleTownshipChange(values.townshipId)
            }
          }}
        />

        <ModalDetailPhase
          visible={detailModalVisible}
          onCancel={() => {
            setDetailModalVisible(false)
            setSelectedPhase(undefined)
          }}
          phaseId={selectedPhase?.id}
          townshipName={selectedTownship?.name}
          onEdit={(phase) => handleEdit(phase)}
          isDeleted={isDeleted}
          onConfirmDelete={handleConfirmDelete}
        />

        <ModalHistoryBudgetPhase
          visible={historyModalVisible}
          onCancel={() => setHistoryModalVisible(false)}
          record={historyPhase}
        />
      </div>
    )
  })
)

export default BudgetPhasePage
