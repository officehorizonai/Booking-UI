import { isGranted, L } from "@lib/abpUtility"
import budgetService from "@services/budget/budgetService"
import BudgetStore from "@stores/budget/budgetStore"
import {
  Button,
  Form,
  Modal,
} from "antd"
import { observer } from "mobx-react"
import React, { useEffect, useState, useRef, useMemo } from "react"
import "../../budget.less"
import CommissionInfoTab from "./CommissionInfoTab"
import CommissionWbsTab from "../../components/BudgetWbsTab"
import CommissionHistoryTab from "../../components/BudgetHistoryTab"
import { useBudgetAllocationWbs } from "../../hooks/useBudgetAllocationWbs"
import { useCategoryAllocationDetails } from "../../hooks/useCategoryAllocationDetails"
import { appPermissions } from "@lib/appconst"
import { BudgetPhaseStatusEnum, PhaseAllocationStatus } from "@lib/enum"

type Props = {
  visible: boolean
  mode: "create" | "edit" | "copy" | "detail"
  initialData?: any
  onCancel: () => void
  onSave: (values: any) => Promise<void> | void
  budgetStore: BudgetStore
  onEdit?: () => void
}

const ModalCreateEditCommission: React.FC<Props> = observer(
  ({
    visible,
    mode,
    initialData,
    onCancel,
    onSave,
    budgetStore,
    onEdit,
  }) => {
    const [form] = Form.useForm()
    const isDetail = mode === "detail"

    const {
      amounts, setAmounts,
      wbsLists, setWbsLists,
      totalBudget,
      wbsOptions,
      loadWbsOptions,
      resetAllocation,
      populateFromAllocations,
      handleAmountChange,
      handleTotalBudgetChange,
      addWbsRow,
      removeWbsRow,
      handleWbsFieldChange,
      validateAllocation,
      buildAllocationPayload,
    } = useBudgetAllocationWbs()

    // Chi tiết phân bổ theo loại quỹ (allocated/used/available) cho HHĐL
    const { loadDetails, clearDetails, getUsageInfo } = useCategoryAllocationDetails("commission")

    useEffect(() => {
      loadWbsOptions()
    }, [])

    // Tab state
    const [activeTab, setActiveTab] = useState<"info" | "wbs" | "history">("info")

    // Form selection lists
    const [phases, setPhases] = useState<any[]>([])
    const [budgetTypes, setBudgetTypes] = useState<any[]>([])

    // Load chi tiết phân bổ khi danh sách quỹ thay đổi
    useEffect(() => {
      const funds = budgetTypes
        .filter((t) => t.budgetId)
        .map((t) => ({ budgetId: t.budgetId, budgetType: t.code }))
      if (funds.length > 0) loadDetails(funds)
      else clearDetails()
    }, [budgetTypes])

    // Bản đồ allocated/used/available theo mã quỹ (edit thì cộng ngược phần đang dùng)
    const availabilityMap = useMemo(() => {
      const map: { [code: string]: ReturnType<typeof getUsageInfo> } = {}
      budgetTypes.forEach((t) => {
        map[t.code] = getUsageInfo(t.code, t.commissionAmount, mode === "edit", initialData?.id)
      })
      return map
    }, [budgetTypes, getUsageInfo, mode, initialData?.id])

    const [historyData, setHistoryData] = useState<any[]>([])
    const [isHistoryLoading, setIsHistoryLoading] = useState(false)
    const [totalHistoryCount, setTotalHistoryCount] = useState(0)
    const [historyPage, setHistoryPage] = useState(1)
    const [historyPageSize, setHistoryPageSize] = useState(10)
    const loadedDetailIdRef = useRef<string | null>(null)
    const historyFetchedRef = useRef(false)
    const [isSaving, setIsSaving] = useState(false)

    // Load data when modal opens or editing occurs
    useEffect(() => {
      if (visible) {
        form.resetFields()
        setPhases([])
        setBudgetTypes([])
        resetAllocation()
        setActiveTab("info")
        loadedDetailIdRef.current = null

        if (initialData && (mode === "edit" || mode === "copy" || mode === "detail")) {
          getDetailData()
        }
      }
    }, [visible, initialData?.id, mode])

    // Populate data when store.commissionDetail is loaded
    useEffect(() => {
      if (
        visible &&
        !budgetStore.isLoadingDetail &&
        budgetStore.commissionDetail &&
        budgetStore.commissionDetail.id === initialData?.id &&
        (mode === "edit" || mode === "copy" || mode === "detail")
      ) {
        if (loadedDetailIdRef.current === initialData.id) {
          return
        }
        loadedDetailIdRef.current = initialData.id

        const data = budgetStore.commissionDetail
        const { allocs } = populateFromAllocations(data)

        // In detail mode, use budgetAllocations directly as a fallback for budgetTypes
        const fallbackBudgetTypes = allocs.map((al: any) => ({
          code: al.budgetTypeCode,
          name: al.budgetTypeCode,
          displayName: al.budgetTypeDisplayName || al.budgetTypeCode,
          commissionAmount: al.amount,
          isActive: true,
        }))
        if (fallbackBudgetTypes.length > 0 && mode === "detail") {
          setBudgetTypes(fallbackBudgetTypes)
        }

        // Load phases and budget types (kể cả detail mode, để lấy budgetId cho từng
        // quỹ -> loadDetails/availabilityMap có thể hiển thị allocated/used/available)
        loadTownshipDependents(data.townshipId, data.phaseId)

        // Set form values
        form.setFieldsValue({
          townshipId: data.townshipId,
          phaseId: data.phaseId,
          programName: data.policyName || data.programName || "",
          policyName: data.policyName || data.programName || "",
          totalBudget: data.totalBudget,
        })
      }
    }, [visible, budgetStore.commissionDetail, budgetStore.isLoadingDetail, mode, initialData?.id])

    // Reset history state khi modal đóng/mở lại
    useEffect(() => {
      if (!visible) {
        setHistoryPage(1)
        setHistoryPageSize(10)
        setTotalHistoryCount(0)
        setHistoryData([])
        historyFetchedRef.current = false
      }
    }, [visible])

    const fetchHistory = async (page: number, pageSize: number) => {
      if (!initialData?.id) return
      setIsHistoryLoading(true)
      try {
        const res = await budgetService.getCommissionAuditLogs(initialData.id, {
          skipCount: (page - 1) * pageSize,
          maxResultCount: pageSize,
        })
        setHistoryData(res?.items || [])
        setTotalHistoryCount(res?.totalCount || 0)
      } catch (e) {
        console.error(e)
      } finally {
        setIsHistoryLoading(false)
      }
    }

    // Chỉ fetch khi user click vào tab history
    useEffect(() => {
      if (activeTab === "history" && initialData?.id) {
        fetchHistory(historyPage, historyPageSize)
      }
    }, [activeTab, historyPage, historyPageSize])


    const getDetailData = async () => {
      await budgetStore.getCommission(initialData?.id)
    }


    const loadTownshipDependents = async (tsId: number, selectedPhaseId?: string) => {
      try {
        const phaseRes = await budgetService.getMasterPhaseAllocations({
          townshipId: tsId,
          includeCategoryAllocations: true,
          // isAllocated: true
          // allocationStatus: PhaseAllocationStatus.FullyAllocated
          status: mode === 'create' ? BudgetPhaseStatusEnum.Active : undefined

        })
        const mappedPhases = (phaseRes || [])?.filter((i) => i.allocationStatus !== PhaseAllocationStatus.NotAllocated)
          .map((p: any) => ({
            ...p,
            id: p.phaseId, // Map phaseId to id for compatibility
          }))
        if (mode === "edit") {
          const currentPhaseId = budgetStore.commissionDetail?.phaseId
          const currentPhaseName = budgetStore.commissionDetail?.phaseName
          if (currentPhaseId && !mappedPhases.some((p: any) => p.id === currentPhaseId)) {
            mappedPhases.push({
              id: currentPhaseId,
              phaseId: currentPhaseId,
              phaseName: currentPhaseName,
              disabled: true,
            })
          }
        }
        setPhases(mappedPhases)

        const targetPhaseId = selectedPhaseId || form.getFieldValue("phaseId")
        if (targetPhaseId) {
          const selectedPhase = mappedPhases.find((p: any) => p.id === targetPhaseId || p.phaseId === targetPhaseId)
          if (selectedPhase) {
            const categoryAllocations = selectedPhase.categoryAllocations || []
            const activeTypes = categoryAllocations.map((ca: any) => ({
              code: ca.budgetType,
              name: ca.budgetType,
              displayName: ca.displayName || ca.budgetType,
              commissionAmount: ca.commissionAmount,
              budgetId: ca.budgetId,
              isActive: true,
            }))
            // Dùng luôn cho cả detail mode để có budgetId -> hiển thị allocated/used/available
            setBudgetTypes(activeTypes)
          }
        }
      } catch (error) {
        console.error(error)
        setPhases([])
        setBudgetTypes([])
      }
    }

    const handlePhaseChange = (phaseId: string) => {
      const selectedPhase = phases.find((p: any) => p.id === phaseId || p.phaseId === phaseId)
      form.setFieldValue("totalBudget", null)

      if (selectedPhase) {
        const categoryAllocations = selectedPhase.categoryAllocations || []
        const activeTypes = categoryAllocations.map((ca: any) => ({
          code: ca.budgetType,
          name: ca.budgetType,
          displayName: ca.displayName || ca.budgetType,
          commissionAmount: ca.commissionAmount,
          budgetId: ca.budgetId,
          isActive: true,
        }))
        setBudgetTypes(activeTypes)

        const initialAmounts: { [code: string]: number } = {}
        const initialWbsLists: any = {}
        activeTypes.forEach((t: any) => {
          initialAmounts[t.code] = 0
        })

        // setTotalBudget(totalCommission ?? 0)
        // form.setFieldValue("totalBudget", totalCommission)
        setAmounts(initialAmounts)
        setWbsLists(initialWbsLists)
      } else {
        // setTotalBudget(0)
        setBudgetTypes([])
        setAmounts({})
        // form.setFieldValue("totalBudget", 0)
        setWbsLists({})
      }
    }

    const handleTownshipChange = (value: number) => {
      setPhases([])
      setBudgetTypes([])
      setAmounts({})
      setWbsLists({})
      form.setFieldsValue({
        phaseId: undefined,
        totalBudget: null,
      })
      loadTownshipDependents(value)
    }

    // Direct Amount allocation change and WBS handlers are provided by useBudgetAllocationWbs hook

    // Map each form field name to its tab
    const fieldTabMap: Record<string, "info" | "wbs"> = {
      townshipId: "info",
      phaseId: "info",
      policyName: "info",
      programName: "info",
      totalBudget: "info",
    }

    // Tab order for priority navigation
    const tabOrder: Array<"info" | "wbs"> = ["info", "wbs"]

    const handleSaveForm = async (isDraft: boolean = false) => {
      setIsSaving(true)
      try {
        const values = await form.validateFields()

        const allocationResult = validateAllocation(budgetTypes, availabilityMap)
        if (!allocationResult.valid) {
          // Navigate to the tab where the allocation error occurred
          // "info" maps to info tab, "wbs" maps to wbs tab
          if (allocationResult.failedTab) {
            setActiveTab(allocationResult.failedTab)
          }
          return
        }

        const { budgetAllocations, wbsList } = buildAllocationPayload()

        // Build Payload
        const payload: any = {
          policyName: values.policyName || values.programName,
          totalBudget: values.totalBudget,
          budgetAllocations: budgetAllocations,
          wbsList: wbsList,
          isDraft: isDraft,
        }

        if (mode !== "edit") {
          payload.townshipId = values.townshipId
          payload.phaseId = values.phaseId
        }

        await onSave(payload)
      } catch (err: any) {
        // Navigate to the first tab that has validation errors
        if (err?.errorFields?.length) {
          const errorFieldNames: string[] = err.errorFields.map((f: any) =>
            Array.isArray(f.name) ? f.name[0] : f.name
          )
          const firstErrorTab = tabOrder.find((tab) =>
            errorFieldNames.some((name) => fieldTabMap[name] === tab)
          )
          if (firstErrorTab) {
            setActiveTab(firstErrorTab)
          }
        }
        console.error(err)
      } finally {
        setIsSaving(false)
      }
    }

    const getModalTitle = () => {
      if (mode === "detail") return L("BUDGET_COMMISSION_DETAIL_TITLE")
      if (mode === "edit") return L("BUDGET_COMMISSION_EDIT_TITLE")
      if (mode === "copy") return L("BUDGET_COMMISSION_COPY_TITLE")
      return L("BUDGET_COMMISSION_CREATE_TITLE")
    }

    return (
      <Modal
        open={visible}
        title={<div style={{ fontWeight: 700, fontSize: 18 }}>{getModalTitle()}</div>}
        onCancel={onCancel}
        width={1000}
        style={{ top: 20 }}
        destroyOnClose
        footer={null}
        maskClosable={false}
        loading={budgetStore.isLoadingDetail}
      >
        {/* Tab Selector Header */}
        <div className="budget-tab-container">
          <div
            className={`tab-item ${activeTab === "info" ? "active" : ""}`}
            onClick={() => setActiveTab("info")}
          >
            {L("COMMISSION_TAB_POLICY_INFO")}
          </div>
          <div
            className={`tab-item ${activeTab === "wbs" ? "active" : ""}`}
            onClick={() => setActiveTab("wbs")}
          >
            {L("PROMOTIONS_TAB_WBS")}
          </div>
          {mode !== "create" && (
            <div
              className={`tab-item ${activeTab === "history" ? "active" : ""}`}
              onClick={() => setActiveTab("history")}
            >
              {L("COMMISSION_TAB_HISTORY")}
            </div>
          )}
        </div>


        <Form
          form={form}
          layout="vertical"
          disabled={isDetail}
          style={{ maxHeight: "calc(100vh - 250px)", overflowY: "auto", paddingRight: 8 }}
        >
          {/* Tab 1: Thông tin chính sách */}
          <div style={{ display: activeTab === "info" ? "block" : "none" }}>
            <CommissionInfoTab
              form={form}
              isDetail={isDetail}
              mode={mode}
              phases={phases}
              handleTownshipChange={handleTownshipChange}
              handlePhaseChange={handlePhaseChange}
              budgetTypes={budgetTypes}
              amounts={amounts}
              totalBudget={totalBudget}
              handleAmountChange={handleAmountChange}
              handleTotalBudgetChange={handleTotalBudgetChange}
              initialData={budgetStore.commissionDetail && budgetStore.commissionDetail.id === initialData?.id ? budgetStore.commissionDetail : initialData}
              budgetStore={budgetStore}
              availabilityMap={availabilityMap}
            />
          </div>

          {/* Tab 2: Danh sách WBS */}
          <div style={{ display: activeTab === "wbs" ? "block" : "none" }}>
            <CommissionWbsTab
              budgetTypes={budgetTypes}
              amounts={amounts}
              wbsLists={wbsLists}
              isDetail={isDetail}
              wbsOptions={wbsOptions}
              handleWbsFieldChange={handleWbsFieldChange}
              removeWbsRow={removeWbsRow}
              addWbsRow={addWbsRow}
            />
          </div>

          {/* Tab 4: Lịch sử thay đổi */}
          {mode !== "create" && (
            <div style={{ display: activeTab === "history" ? "block" : "none" }}>
              <CommissionHistoryTab
                isHistoryLoading={isHistoryLoading}
                historyData={historyData}
                totalCount={totalHistoryCount}
                currentPage={historyPage}
                pageSize={historyPageSize}
                onPageChange={(page, pSize) => {
                  setHistoryPage(page)
                  setHistoryPageSize(pSize)
                }}
              />
            </div>
          )}
        </Form>

        <div className="budget-footer-actions" style={{ marginTop: 0 }}>
          <Button className="btn-budget-secondary" onClick={onCancel}>
            {L("BTN_CANCEL")}
          </Button>
          {mode == "detail" && isGranted(appPermissions.budgetCommission.update) && (
            <Button
              className="btn-budget-primary"
              onClick={onEdit}
            >
              {L("PROMOTIONS_BTN_EDIT")}
            </Button>
          )}
          {!isDetail && (
            <>
              {mode === "create" && <Button
                className="btn-budget-orange"
                loading={isSaving}
                disabled={isSaving}
                onClick={() => handleSaveForm(true)}
              >
                {L("PROMOTIONS_BTN_SAVE_DRAFT")}
              </Button>}
              <Button
                className="btn-budget-primary"
                loading={isSaving}
                disabled={isSaving}
                onClick={() => handleSaveForm(false)}
              >
                {L(mode === "create" ? "PROMOTIONS_BTN_SAVE_AND_SEND_APPROVE" : "BTN_SAVE")}
              </Button>
            </>
          )}
        </div>
      </Modal>
    )
  }
)

export default ModalCreateEditCommission
