import { HistoryOutlined, SearchOutlined } from "@ant-design/icons"
import { isGranted, L } from "@lib/abpUtility"
import { BudgetPhaseStatusEnum, PhaseAllocationStatus, PhaseTypeEnum } from "@lib/enum"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Card, Col, Input, Row, Select, Tooltip, Spin, Empty } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import "../budget.less"
import ModalAllocateCategories from "./components/ModalAllocateCategories"
import ModalConfigureMaster from "./components/ModalConfigureMaster"
import ModalHistoryAllocation from "./components/ModalHistoryAllocation"
import { ReactComponent as BudgetIcon } from "@assets/icons/Budget.svg"
import { filterOptions, formatNumber, formatAmountShort } from "@lib/helper"
import { getPhaseTypeName, getPhaseAllocationStatusTag } from "../budgetPhase"
import { appPermissions } from "@lib/appconst"

interface AllocationCardHeaderProps {
  phase: any
}

const AllocationCardHeader: React.FC<AllocationCardHeaderProps> = ({ phase }) => {
  const phaseTypeName = getPhaseTypeName(phase.phaseType)
  const phaseBudgetVal = phase.phaseBudget || phase.budget || 0
  const funds = phase ? phase.budgets : []
  const unallocatedAmount = phase.unallocatedAmount || 0

  return (
    <>
      <div>
        <div className="phase-name">
          {phase.phaseName}
        </div>
        <div className="phase-meta">
          {phase && (
            <span>
              <div className={`budget-status-tag ${phase.phaseType === PhaseTypeEnum.Sales ? "red" : "blue"}`}>
                {phaseTypeName}
              </div>
            </span>
          )}
        </div>
      </div>
      <div className="budget-amount">
        {formatNumber(phaseBudgetVal)}
        <span className="currency">VNĐ</span>
        {funds.length > 0 && unallocatedAmount > 0 && (
          <div style={{ color: "#16A34A", fontSize: "11px", fontWeight: "bold", marginTop: "2px" }}>
            ⤻ {formatNumber(unallocatedAmount)} VNĐ
          </div>
        )}
        <div style={{ fontSize: "11px", color: "#8c8c8c", marginTop: "4px", fontWeight: "normal" }}>
          {L("BUDGET_ALLOCATION_CARD_SUB")}
        </div>
      </div>
    </>
  )
}

type Props = {
  budgetStore: BudgetStore
}

const BudgetAllocationPage = inject(
  Stores.BudgetStore,
)(
  observer((props: Props) => {
    const { budgetTypeDefinitions } = props.budgetStore


    const [townshipId, setTownshipId] = useState<number | undefined>(undefined)
    const [activeTab, setActiveTab] = useState<"master" | "category">("master")
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedPhaseFilter, setSelectedPhaseFilter] = useState<string | undefined>(undefined)

    // Modals visibility states
    const [masterModalVisible, setMasterModalVisible] = useState(false)
    const [categoryModalVisible, setCategoryModalVisible] = useState(false)

    // Active records for modals
    const [selectedMasterAlloc, setSelectedMasterAlloc] = useState<any>(undefined)

    const [selectedCategoryFund, setSelectedCategoryFund] = useState<any>(undefined)

    // History modal
    const [historyModalVisible, setHistoryModalVisible] = useState(false)
    const [historyRecordId, setHistoryRecordId] = useState<any>(undefined)
    const [historyRecordName, setHistoryRecordName] = useState<string>("")
    const [historyType, setHistoryType] = useState<"master" | "category">("master")
    const [isEdit, setIsEdit] = useState(false)



    useEffect(() => {
      props.budgetStore.getTownShips()
      props.budgetStore.getBudgetTypeDefinitions()
    }, [])

    const { listTownship, masterPhaseAllocations } = props.budgetStore
    // useEffect(() => {
    //   if (listTownship.length > 0 && !townshipId) {
    //     setTownshipId(listTownship[0].id)
    //   }
    // }, [listTownship, townshipId])

    useEffect(() => {
      if (townshipId) {
        const filter = {
          includeCategoryAllocations: activeTab === 'master' ? false : true,
          // isAllocated: activeTab === 'master' ? undefined : true,
        }
        props.budgetStore.getMasterPhaseAllocations({ townshipId, ...filter })
      }
    }, [townshipId, activeTab])


    // Filter Logic
    const filteredPhases = (masterPhaseAllocations || []).filter((phase: any) => {
      if (selectedPhaseFilter && phase.phaseId !== selectedPhaseFilter) return false
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchName = (phase.phaseName || "").toLowerCase().includes(query)
        if (!matchName) return false
      }

      return true
    })

    const handleOpenMasterModal = (alloc?: any) => {
      setSelectedMasterAlloc(alloc)
      setMasterModalVisible(true)
    }

    const handleSaveMaster = async (payload: any) => {
      try {
        await props.budgetStore.configureDynamicMasterStructure(payload)

        // Refresh Phases
        if (townshipId) {
          const filter = {
            includeCategoryAllocations: activeTab === 'master' ? false : true,
            // isAllocated: activeTab === 'master' ? undefined : true,
          }
          await props.budgetStore.getMasterPhaseAllocations({ townshipId, ...filter })
        }
      } catch (err) {
        console.error(err)
      }
    }

    const handleOpenCategoryModal = (fund: any, phase: any, isEdit: boolean) => {

      setSelectedCategoryFund(fund)
      setSelectedMasterAlloc(phase)
      setCategoryModalVisible(true)
      setIsEdit(isEdit)
    }

    const handleSaveCategory = async (payload: any) => {
      try {
        await props.budgetStore.allocateBudgetCategories(payload)


        // Refresh Phases
        if (townshipId) {
          const filter = {
            includeCategoryAllocations: activeTab === 'master' ? false : true,
            // isAllocated: activeTab === 'master' ? undefined : true,
          }
          await props.budgetStore.getMasterPhaseAllocations({ townshipId, ...filter })
        }
      } catch (err) {
        console.error(err)
      }
    }

    const handleOpenMasterHistory = (phase: any) => {
      setHistoryRecordId(phase.phaseId)
      setHistoryRecordName(phase.phaseName || "")
      setHistoryType("master")
      setHistoryModalVisible(true)
    }

    const handleOpenCategoryHistory = (categoryDetail: any) => {
      setHistoryRecordId(categoryDetail.budgetId || categoryDetail.id)
      setHistoryRecordName(categoryDetail.budgetType || "")
      setHistoryType("category")
      setHistoryModalVisible(true)
    }

    // Helper: Compute HSL color based on status and index
    const getSegmentColor = (isActive: boolean, index: number) => {
      if (isActive) {
        // Active: Crimson Red to pink gradient (hsl brand)
        return `hsl(354, 75%, ${25 + index * 8}%)`
      }
      // Closed/Locked: Grayscale gradient
      return `hsl(0, 0%, ${40 + index * 8}%)`
    }

    const { budgetStore: { isLoading } } = props

    return (
      <div className="budget-page">
        {/* Header */}
        <div className="budget-header">
          <span className="budget-title">{L("BUDGET_ALLOCATION_TITLE")}</span>
        </div>

        {/* Township Selector Card */}
        <Card className="phase-township-selector" >
          <div className="phase-township-selector-content">
            <div>
              <span className="township-label"><BudgetIcon /> {L("BUDGET_TOWNSHIP")}: </span>
              <Select
                style={{ width: 220 }}
                placeholder={L("PHASE_SELECT_TOWNSHIP")}
                value={townshipId}
                onChange={setTownshipId}
                showSearch
                filterOption={filterOptions}
                options={listTownship.map((t: any) => ({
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



        {/* Custom Tab Switcher */}
        <div className="budget-tab-container">
          <div
            className={`tab-item ${activeTab === "master" ? "active" : ""}`}
            onClick={() => setActiveTab("master")}
          >
            {L("BUDGET_ALLOCATION_TAB_MASTER")}
          </div>
          <div
            className={`tab-item ${activeTab === "category" ? "active" : ""}`}
            onClick={() => setActiveTab("category")}
          >
            {L("BUDGET_ALLOCATION_TAB_CATEGORY")}
          </div>
        </div>

        {/* Filter & Action Row */}
        {townshipId && activeTab === "master" && (

          <Row style={{ marginBottom: 16 }} gutter={[8, 16]} align="middle"  >
            <Col xs={24} md={5}>
              <Input
                prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
                placeholder={L("BUDGET_ALLOCATION_SEARCH_PLACEHOLDER")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                allowClear
              />
            </Col>
            <Col xs={24} md={5}>
              <Select
                style={{ width: "100%" }}
                placeholder={L("BUDGET_ALLOCATION_FILTER_ALL_PHASES")}
                value={selectedPhaseFilter}
                onChange={setSelectedPhaseFilter}
                allowClear
              >
                <Select.Option value={undefined}>
                  {L("BUDGET_ALLOCATION_FILTER_ALL_PHASES")}
                </Select.Option>
                {masterPhaseAllocations.map((p) => (
                  <Select.Option key={p.phaseId} value={p.phaseId}>
                    {p.phaseName}
                  </Select.Option>
                ))}
              </Select>
            </Col>


          </Row>

        )}

        {!townshipId &&
          <div className="empty-card">
            <Empty description={<span >{L("BUDGET_MODAL_TOWNSHIP_REQUIRED")}</span>} />
          </div>}

        <Spin spinning={isLoading}>
          {/* Master Structure Tab Content */}
          {townshipId && activeTab === "master" && (
            <div className="phase-allocation-list">
              {filteredPhases?.length <= 0 ?
                <div className="empty-card">
                  <Empty description={L("NO_DATA")} style={{ padding: "40px 0" }} />
                </div> :
                filteredPhases.map((phase: any) => {
                  const isActive = phase.status === BudgetPhaseStatusEnum.Active
                  const phaseBudgetVal = phase.phaseBudget || 0
                  const allocationStatus = phase.allocationStatus
                  const isFullyAllocated = allocationStatus === PhaseAllocationStatus.FullyAllocated
                  const unallocatedAmount = phase.unallocatedAmount || 0
                  const unallocatedPercentage = phaseBudgetVal > 0 ? (unallocatedAmount / phaseBudgetVal) * 100 : 0

                  return (
                    <Card key={phase.phaseId} className={`allocation-card ${!isActive ? "inactive" : ""}`}>
                      <div className="allocation-card-header">
                        <AllocationCardHeader phase={phase} />
                        {/* Horizontal Segmented Bar */}
                        <div className="budget-segmented-bar">
                          {(phase.budgets || []).map((fund: any, idx: number) => {
                            if (fund.derivedPercentage <= 0) return null
                            return (
                              <Tooltip
                                key={fund.id || idx}
                                title={`${fund.budgetType}: ${fund.derivedPercentage}% (${formatNumber(fund.allocatedAmount)} VNĐ)`}
                              >
                                <div
                                  className="bar-segment"
                                  style={{
                                    width: `${fund.derivedPercentage}%`,
                                    backgroundColor: getSegmentColor(isActive, idx),
                                  }}
                                >
                                  <span className='segment-value'>
                                    {formatAmountShort(fund.allocatedAmount)}
                                  </span>
                                  <div className='segment-name'>
                                    {fund.budgetType}
                                  </div>
                                </div>
                              </Tooltip>
                            )
                          })}
                          {phase.budgets?.length > 0 && unallocatedAmount > 0 && (
                            <Tooltip
                              key="unallocated"
                              title={`${L("BUDGET_ALLOCATION_UNALLOCATED")}: ${unallocatedPercentage.toFixed(2)}% (${formatNumber(unallocatedAmount)} VNĐ)`}
                            >
                              <div
                                className="bar-segment"
                                style={{
                                  width: `${unallocatedPercentage}%`,
                                  backgroundColor: "#8c8c8c",
                                }}
                              >
                                <span className='segment-value'>
                                  {formatAmountShort(unallocatedAmount)}
                                </span>
                                <div className='segment-name'>
                                  {L("BUDGET_ALLOCATION_UNALLOCATED")}
                                </div>
                              </div>
                            </Tooltip>
                          )}
                        </div>


                        {/* Actions */}
                        <div className="budget-segmented-action" >
                          {/* //status: ưu tiên deactive, còn lại theo allocationStatus (map key dịch) */}
                          {(() => {
                            const statusTag = getPhaseAllocationStatusTag(isActive, allocationStatus)
                            return (
                              <div className={`budget-status-tag ${statusTag.color} max-w-120`}>
                                {statusTag.text}
                              </div>
                            )
                          })()}

                          {!isGranted(appPermissions.budgetAllocation.configure) || isFullyAllocated || !isActive ? (
                            <Button
                              className="btn-budget-blue max-w-120"
                              size="small"
                              onClick={() => handleOpenMasterModal(phase)}
                            >
                              {L("BUDGET_ALLOCATION_BTN_DETAIL")}
                            </Button>
                          ) : (
                            <Button
                              size="small"
                              className="btn-budget-red max-w-120"
                              onClick={() => handleOpenMasterModal(phase)}
                              title={L("BUDGET_ALLOCATION_CONFIGURE")}
                            >
                              {L("BUDGET_ALLOCATION_CONFIGURE")}
                            </Button>
                          )}
                          <Tooltip title={L("BUDGET_HISTORY_TITLE")}>
                            <Button
                              size="small"
                              type="text"
                              icon={<HistoryOutlined style={{ color: '#FB923C' }} />}
                              onClick={() => handleOpenMasterHistory(phase)}
                            />
                          </Tooltip>
                        </div>
                      </div>
                    </Card>
                  )
                })}
            </div>
          )}

          {/* Category Split Tab Content */}
          {townshipId && activeTab === "category" && (
            <div className="phase-allocation-list">
              {(() => {

                if (filteredPhases.length === 0) {
                  return (
                    <div className="empty-card">
                      <Empty description={L("NO_DATA")} style={{ padding: "40px 0" }} />
                    </div>
                  )
                }

                return filteredPhases.map((phase: any) => {
                  const isActive = phase.status === BudgetPhaseStatusEnum.Active

                  const phaseBudgetVal = phase.phaseBudget || 0
                  const unallocatedAmount = phase.unallocatedAmount || 0
                  const unallocatedPercentage = phaseBudgetVal > 0 ? (unallocatedAmount / phaseBudgetVal) * 100 : 0

                  return (
                    <Card key={phase.phaseId} className={`allocation-card ${!isActive ? "inactive" : ""}`}>
                      <div className="allocation-card-header">
                        <AllocationCardHeader phase={phase} />
                        {/* Horizontal Segmented Bar */}

                        <div className="budget-segmented-bar">
                          {phase.budgets?.map((fund: any, idx: number) => {
                            if (fund.derivedPercentage <= 0) return null
                            return (
                              <Tooltip
                                key={fund.id || idx}
                                title={`${fund.budgetType}: ${fund.derivedPercentage}% (${formatNumber(fund.allocatedAmount)} VNĐ)`}
                              >
                                <div
                                  className="bar-segment"
                                  style={{
                                    width: `${fund.derivedPercentage}%`,
                                    backgroundColor: getSegmentColor(isActive, idx),
                                  }}
                                >
                                  <span className='segment-value'>
                                    {formatAmountShort(fund.allocatedAmount)}
                                  </span>
                                  <div className='segment-name'>
                                    {fund.budgetType}
                                  </div>
                                </div>
                              </Tooltip>
                            )
                          })}
                          {phase.budgets?.length > 0 && unallocatedAmount > 0 && (
                            <Tooltip
                              key="unallocated"
                              title={`${L("BUDGET_ALLOCATION_UNALLOCATED")}: ${unallocatedPercentage.toFixed(2)}% (${formatNumber(unallocatedAmount)} VNĐ)`}
                            >
                              <div
                                className="bar-segment"
                                style={{
                                  width: `${unallocatedPercentage}%`,
                                  backgroundColor: "#8c8c8c",
                                }}
                              >
                                <span className='segment-value'>
                                  {formatAmountShort(unallocatedAmount)}
                                </span>
                                <div className='segment-name'>
                                  {L("BUDGET_ALLOCATION_UNALLOCATED")}
                                </div>
                              </div>
                            </Tooltip>
                          )}
                        </div>

                      </div>

                      {phase.categoryAllocations?.length > 0 ? (
                        <div className="nested-allocation-rows">
                          {phase.categoryAllocations?.map((categoryDetail: any) => {
                            const fundBudget = categoryDetail.allocatedAmount || 0

                            return (
                              <Row
                                key={categoryDetail.id}
                                className="nested-allocation-row"
                                align="middle"
                                gutter={16}
                              >
                                <Col span={4}>
                                  <span className="fund-row-name">
                                    {categoryDetail.budgetType}
                                  </span>
                                </Col>
                                <Col span={6}>
                                  <span className="fund-row-budget">
                                    {formatNumber(fundBudget)} VNĐ
                                  </span>
                                </Col>
                                <Col span={5}>
                                  <div className="category-col-container">
                                    <div className="category-col-label">
                                      {L("BUDGET_ALLOCATION_CATEGORY_PROMOTION")}
                                    </div>

                                    <div className="category-col-amount promo">
                                      {formatNumber(categoryDetail?.promotionAmount)} VNĐ
                                    </div>
                                  </div>
                                </Col>
                                <Col span={5}>
                                  <div className="category-col-container">
                                    <div className="category-col-label">
                                      {L("BUDGET_ALLOCATION_CATEGORY_COMMISSION")}
                                    </div>
                                    <div className="category-col-amount comm">
                                      {formatNumber(categoryDetail?.commissionAmount)} VNĐ
                                    </div>
                                  </div>
                                </Col>
                                <Col span={4} className="fund-row-actions-col">
                                  <Button
                                    size="small"
                                    className={"btn-budget-blue"}
                                    onClick={() => handleOpenCategoryModal(categoryDetail, phase, false)}
                                  >
                                    {L("BUDGET_ALLOCATION_BTN_DETAIL")}
                                  </Button>
                                  {isGranted(appPermissions.budgetAllocation.configure) && <Button
                                    size="small"
                                    className={"btn-budget-primary"}
                                    onClick={() => handleOpenCategoryModal(categoryDetail, phase, true)}
                                  >
                                    {L("BUDGET_ALLOCATION_BTN_ALLOCATE")}
                                  </Button>}
                                  <Tooltip title={L("BUDGET_HISTORY_TITLE")}>
                                    <Button
                                      size="small"
                                      type="text"
                                      icon={<HistoryOutlined style={{ color: '#FB923C' }} />}
                                      onClick={() => handleOpenCategoryHistory(categoryDetail)}
                                    />
                                  </Tooltip>
                                </Col>
                              </Row>
                            )
                          })}
                        </div>
                      ) : (
                        <div style={{ padding: "20px 0", textAlign: "center", background: "#fafafa", borderRadius: "8px", border: "1px dashed #d9d9d9" }}>
                          <span style={{ color: "#8c8c8c" }}>{L("BUDGET_ALLOCATION_NO_STRUCTURE_FOR_CATEGORY")}</span>
                        </div>
                      )}
                    </Card>
                  )
                })
              })()}
            </div>
          )}
        </Spin>

        {/* Modals */}
        <ModalConfigureMaster
          visible={masterModalVisible}
          onCancel={() => setMasterModalVisible(false)}
          townshipId={townshipId}
          budgetTypeDefinitions={budgetTypeDefinitions}
          onSave={handleSaveMaster}
          initialValues={selectedMasterAlloc}
          townships={listTownship}
        />

        <ModalAllocateCategories
          visible={categoryModalVisible}
          onCancel={() => setCategoryModalVisible(false)}
          townshipId={townshipId}
          fund={selectedCategoryFund}
          initialValues={selectedMasterAlloc}
          onSave={handleSaveCategory}
          townships={listTownship}
          isEdit={isEdit}
        />

        <ModalHistoryAllocation
          visible={historyModalVisible}
          onCancel={() => setHistoryModalVisible(false)}
          townshipId={townshipId}
          recordId={historyRecordId}
          recordName={historyRecordName}
          type={historyType}
        />
      </div >
    )
  })
)

export default BudgetAllocationPage
