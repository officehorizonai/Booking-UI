import { isGranted, L } from "@lib/abpUtility"
import budgetService from "@services/budget/budgetService"
import BudgetStore from "@stores/budget/budgetStore"
import { Button, Form, Modal } from "antd"
import dayjs from "dayjs"
import { observer } from "mobx-react"
import React, { useEffect, useRef, useState, useMemo } from "react"
import "../../budget.less"
import BudgetAllocationCard from "../../components/BudgetAllocationCard"
import type { AttachmentUploadRef } from "../../components/BudgetAttachmentUpload"
import BudgetHistoryTab from "../../components/BudgetHistoryTab"
import BudgetWbsTab from "../../components/BudgetWbsTab"
import { useBudgetAllocationWbs } from "../../hooks/useBudgetAllocationWbs"
import { useCategoryAllocationDetails } from "../../hooks/useCategoryAllocationDetails"
import {
  DiscountType,
} from "../hooks/usePromotionForm"
import PromotionAttachmentTab from "./PromotionAttachmentTab"
import PromotionInfoTab from "./PromotionInfoTab"
import PromotionUsageTab from "./PromotionUsageTab"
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

const ModalCreateEditPromotion: React.FC<Props> = observer(
  ({ visible, mode, initialData, onCancel, onSave, budgetStore, onEdit }) => {
    const [form] = Form.useForm()
    const isDetail = mode === "detail"

    const {
      amounts,
      setAmounts,
      wbsLists,
      setWbsLists,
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

    // Chi tiết phân bổ theo loại quỹ (allocated/used/available) cho CTKM
    const { loadDetails, clearDetails, getUsageInfo } = useCategoryAllocationDetails("promotion")

    // Tab state
    const [activeTab, setActiveTab] = useState<
      "info" | "allocation" | "wbs" | "attachment" | "usage" | "history"
    >("info")

    // Form selection lists
    const [phases, setPhases] = useState<any[]>([])
    const [projects, setProjects] = useState<any[]>([])
    const [budgetTypes, setBudgetTypes] = useState<any[]>([])

    // Scope
    const [selectedBlocks, setSelectedBlocks] = useState<any[]>([])
    const [selectedProducts, setSelectedProducts] = useState<any[]>([])

    // Discount
    const [discountType, setDiscountType] = useState<DiscountType>("percentage")

    // History
    const [historyData, setHistoryData] = useState<any[]>([])
    const [isHistoryLoading, setIsHistoryLoading] = useState(false)
    const [totalHistoryCount, setTotalHistoryCount] = useState(0)
    const [historyPage, setHistoryPage] = useState(1)
    const [historyPageSize, setHistoryPageSize] = useState(10)

    // State cho loading scope
    const [isScopeLoading, setIsScopeLoading] = useState(false)
    const [isSaving, setIsSaving] = useState(false)

    const [attachmentTabMounted, setAttachmentTabMounted] = useState(false)
    const [usageTabMounted, setUsageTabMounted] = useState(false)
    // Danh sách sử dụng chỉ có ý nghĩa với CTKM đã tồn tại (không áp dụng khi tạo mới / sao chép)
    const showUsageTab = mode === "detail" || mode === "edit"

    const loadedDetailIdRef = useRef<string | null>(null)
    const attachmentTabRef = useRef<AttachmentUploadRef>(null)

    const activeProjectId = Form.useWatch("projectId", form)

    useEffect(() => {
      budgetStore.getTownShips()
      loadWbsOptions()
      budgetStore.getBudgetPromotionTypes({}, false)
    }, [])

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

    // Reset & trigger detail load when modal opens
    useEffect(() => {
      if (visible) {
        form.resetFields()
        setPhases([])
        setProjects([])
        setBudgetTypes([])
        resetAllocation()
        setSelectedBlocks([])
        setSelectedProducts([])
        setDiscountType("percentage")
        setActiveTab("info")
        loadedDetailIdRef.current = null

        if (
          initialData &&
          (mode === "edit" || mode === "copy" || mode === "detail")
        ) {
          getDetailData()
        }
      }
    }, [visible, initialData?.id, mode])

    // Populate when promotionDetail is loaded from store
    useEffect(() => {
      if (
        visible &&
        !budgetStore.isLoadingDetail &&
        budgetStore.promotionDetail &&
        budgetStore.promotionDetail.id === initialData?.id &&
        (mode === "edit" || mode === "copy" || mode === "detail")
      ) {
        if (loadedDetailIdRef.current === initialData.id) return
        loadedDetailIdRef.current = initialData.id

        const data = budgetStore.promotionDetail
        const { allocs } = populateFromAllocations(data)

        // Gọi API lấy block/unit đầy đủ dựa vào id — giống cách ModalCreateEditPhase
        const populateScopeFromApi = async () => {
          if (!data.scopeBlocks) {
            setSelectedBlocks([])
            setSelectedProducts([])
            return
          }

          let blockIds: number[] = []
          let unitIds = new Set<string>()
          try {
            blockIds = JSON.parse(data.scopeBlocks).map((b: any) => Number(b.Ma)).filter(Boolean)
          } catch { blockIds = [] }
          try {
            unitIds = new Set(JSON.parse(data.scopeUnits || "[]").map((u: any) => String(u.Ma)).filter(Boolean))
          } catch { unitIds = new Set() }

          if (blockIds.length === 0) {
            setSelectedBlocks([])
            setSelectedProducts([])
            return
          }

          setIsScopeLoading(true)
          try {
            const projectBlocks = await budgetService.getBlockByProject({ projectIds: data.projectId })
            const selBlocks = (projectBlocks || []).filter((b: any) => blockIds.includes(b.id))

            const allUnits = selBlocks.length > 0
              ? await budgetService.getUnitByBlock({ blockIds: selBlocks.map((b: any) => b.id) })
              : []

            const selProducts = (allUnits || [])
              .filter((u: any) => unitIds.has(String(u.id)))
              .map((u: any) => {
                const block = (projectBlocks || []).find((b: any) => b.id === u.blockId)
                return { ...u, blockName: u.blockName || block?.description || block?.name || "" }
              })

            setSelectedBlocks(selBlocks)
            setSelectedProducts(selProducts)
          } catch (err) {
            console.error("Error loading scope from API:", err)
            setSelectedBlocks([])
            setSelectedProducts([])
          } finally {
            setIsScopeLoading(false)
          }
        }
        populateScopeFromApi()

        // Discount type
        const hasCash = data.cashAmount && data.cashAmount > 0
        const hasRate = data.discountRate && data.discountRate > 0
        setDiscountType(hasCash && !hasRate ? "cash" : "percentage")

        // Load phases and budget types (kể cả detail mode, để lấy budgetId cho từng
        // quỹ -> loadDetails/availabilityMap có thể hiển thị allocated/used/available)
        loadTownshipDependents(data.townshipId, data.phaseId)
        loadProjectsByTownship(data.townshipId)

        // Fallback budget types from allocations in detail mode
        const fallbackBudgetTypes = allocs.map((al: any) => ({
          code: al.budgetTypeCode,
          name: al.budgetTypeCode,
          displayName: al.budgetTypeDisplayName || al.budgetTypeCode,
          isActive: true,
        }))
        if (fallbackBudgetTypes.length > 0 && mode === "detail") {
          setBudgetTypes(fallbackBudgetTypes)
        }
        // Form values
        form.setFieldsValue({
          townshipId: data.townshipId,
          phaseId: data.phaseId,
          projectId: data.projectId,
          programName: data.programName || "",
          giftName: data.giftName || "",
          startDate: data.startDate ? dayjs(data.startDate) : null,
          endDate: data.endDate ? dayjs(data.endDate) : null,
          discountType: hasCash && !hasRate ? "cash" : "percentage",
          discountRate: data.discountRate,
          cashAmount: data.cashAmount,
          quota: data.quota,
          totalBudget: data.totalBudget,
          description: data.description,
          promotionTypeId: data.promotionTypeId
        })
      }
    }, [
      visible,
      budgetStore.promotionDetail,
      budgetStore.isLoadingDetail,
      mode,
      initialData?.id,
    ])

    // Reset history & attachment state khi modal đóng
    useEffect(() => {
      if (!visible) {
        setHistoryPage(1)
        setHistoryPageSize(10)
        setTotalHistoryCount(0)
        setHistoryData([])
        setAttachmentTabMounted(false)
        setUsageTabMounted(false)
      }
    }, [visible])

    const fetchHistory = async (page: number, pageSize: number) => {
      if (!initialData?.id) return
      setIsHistoryLoading(true)
      try {
        const res = await budgetService.getPromotionAuditLogs(initialData.id, {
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

    // Chỉ fetch history khi user click vào tab history
    useEffect(() => {
      if (activeTab === "history" && initialData?.id) {
        fetchHistory(historyPage, historyPageSize)
      }
    }, [activeTab, historyPage, historyPageSize])

    const getDetailData = async () => {
      await budgetStore.getPromotion(initialData?.id)
    }

    const loadProjectsByTownship = async (townshipId: number) => {
      if (townshipId) {
        const res = await budgetStore.getProjectByTownship({ townshipId })
        setProjects(res || [])
      } else {
        setProjects([])
      }
    }

    const loadTownshipDependents = async (
      tsId: number,
      selectedPhaseId?: string
    ) => {
      try {
        const phaseRes = await budgetService.getMasterPhaseAllocations({
          townshipId: tsId,
          includeCategoryAllocations: true,
          // allocationStatus: PhaseAllocationStatus.FullyAllocated
          // isAllocated: true
          status: mode === 'create' ? BudgetPhaseStatusEnum.Active : undefined
        })
        const mappedPhases = (phaseRes || [])?.filter((i) => i.allocationStatus !== PhaseAllocationStatus.NotAllocated)
          .map((p: any) => ({
            ...p,
            id: p.phaseId,
          }))

        if (mode === "edit") {
          const currentPhaseId = budgetStore.promotionDetail?.phaseId
          const currentPhaseName = budgetStore.promotionDetail?.phaseName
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
          const selectedPhase = mappedPhases.find(
            (p: any) => p.id === targetPhaseId || p.phaseId === targetPhaseId
          )
          if (selectedPhase?.categoryAllocations) {
            const types = selectedPhase.categoryAllocations.map((ca: any) => ({
              code: ca.budgetType,
              name: ca.budgetType,
              displayName: ca.displayName || ca.budgetType,
              commissionAmount: ca.promotionAmount,
              budgetId: ca.budgetId,
              isActive: true,
            }))
            // Dùng luôn cho cả detail mode để có budgetId -> hiển thị allocated/used/available
            setBudgetTypes(types)
          }
        }
      } catch (error) {
        console.error(error)
        setPhases([])
        if (mode !== "detail") setBudgetTypes([])
      }
    }

    const handleTownshipChange = (value: number) => {
      setPhases([])
      setBudgetTypes([])
      setAmounts({})
      setWbsLists({})
      setSelectedBlocks([])
      setSelectedProducts([])
      setProjects([])
      form.setFieldsValue({
        phaseId: undefined,
        projectId: undefined,
        totalBudget: undefined,
      })
      loadTownshipDependents(value)
      loadProjectsByTownship(value)
    }

    const handlePhaseChange = (phaseId: string) => {
      const selectedPhase = phases.find(
        (p: any) => p.id === phaseId || p.phaseId === phaseId
      )
      form.setFieldValue("totalBudget", null)
      if (selectedPhase?.categoryAllocations) {
        const cats = selectedPhase.categoryAllocations
        const types = cats.map((ca: any) => ({
          code: ca.budgetType,
          name: ca.budgetType,
          displayName: ca.displayName || ca.budgetType,
          commissionAmount: ca.promotionAmount,
          budgetId: ca.budgetId,
          isActive: true,
        }))
        setBudgetTypes(types)
        const initialAmounts: { [code: string]: number } = {}
        types.forEach((t: any) => {
          initialAmounts[t.code] = 0
        })
        setAmounts(initialAmounts)
        setWbsLists({})
      } else {
        setBudgetTypes([])
        setAmounts({})
        setWbsLists({})
      }
    }

    const handleProjectChange = (_value: number) => {
      setSelectedBlocks([])
      setSelectedProducts([])
    }

    const handleMappingChange = (blocks: any[], products: any[]) => {
      setSelectedBlocks(blocks)
      setSelectedProducts(products)
    }

    // Map each form field name to its tab
    const fieldTabMap: Record<string, "info" | "allocation" | "wbs"> = {
      townshipId: "info",
      phaseId: "info",
      programName: "info",
      startDate: "info",
      endDate: "info",
      giftName: "info",
      discountType: "info",
      discountRate: "info",
      cashAmount: "info",
      quota: "info",
      totalBudget: "info",
      description: "info",
      promotionTypeId: "info",
      projectId: "info",
    }

    // Tab order for priority navigation
    const tabOrder: Array<"info" | "allocation" | "wbs"> = ["info", "allocation", "wbs"]

    // Amount and WBS handlers are provided by useBudgetAllocationWbs hook

    const handleSaveForm = async (isDraft: boolean = false) => {
      setIsSaving(true)
      try {
        const values = await form.validateFields()

        const allocationResult = validateAllocation(budgetTypes, availabilityMap)
        if (!allocationResult.valid) {
          // "info" lỗi phân bổ quỹ → tab "allocation"; "wbs" lỗi WBS → tab "wbs"
          if (allocationResult.failedTab === "info") setActiveTab("allocation")
          else if (allocationResult.failedTab === "wbs") setActiveTab("wbs")
          return
        }

        // Build scope
        let finalBlocks: any[] = [...selectedBlocks]
        let finalUnits: any[] = []

        const projectIdArray: number[] = Array.isArray(values.projectId)
          ? values.projectId
          : values.projectId != null
            ? [values.projectId]
            : []

        if (selectedBlocks.length === 0) {
          if (selectedProducts.length > 0) {
            // Khi không chọn Block, chọn unit => khi lưu sẽ tất cả unit được chọn
            finalUnits = [...selectedProducts]
          } else {
            // Khi không chọn Block, không chọn unit => khi lưu sẽ tất cả unit của tất cả block của dự án
            if (projectIdArray.length > 0) {
              const projectBlocks = await budgetService.getBlockByProject({
                projectIds: projectIdArray,
              })
              finalBlocks = (projectBlocks || []).map((b: any) => ({
                id: b.id,
                Ma: b.id,
                Ten: b.name || b.blockName || b.description || "",
                description: b.description || b.name || "",
              }))
              const blockIds = finalBlocks.map((b) => b.id || b.Ma)
              if (blockIds.length > 0) {
                const units = await budgetService.getUnitByBlock({ blockIds })
                finalUnits = (units || []).map((u: any) => ({
                  id: u.id,
                  Ma: u.id,
                  Ten: u.name || u.unitName || "",
                  blockId: u.blockId,
                }))
              }
            }
          }
        } else {
          // Khi chọn Block (ví dụ Block 1, Block 2, ...)
          const blocksWithSelectedUnits = new Set<number>()
          selectedProducts.forEach((p: any) => {
            const bId = p.blockId
            if (bId) {
              blocksWithSelectedUnits.add(Number(bId))
            }
          })

          // Những block đã chọn nhưng chưa chọn unit nào -> lấy toàn bộ unit của block đó
          const blocksWithoutSelectedUnits = selectedBlocks.filter(
            (b: any) => !blocksWithSelectedUnits.has(Number(b.id || b.Ma))
          )

          // Lấy các unit đã chọn thuộc các block nằm trong selectedBlocks
          const selectedUnitsForSelectedBlocks = selectedProducts.filter(
            (p: any) =>
              selectedBlocks.some(
                (b: any) => Number(b.id || b.Ma) === Number(p.blockId)
              )
          )

          let unitsForBlocksWithoutSelection: any[] = []
          if (blocksWithoutSelectedUnits.length > 0) {
            const blockIdsToFetch = blocksWithoutSelectedUnits.map(
              (b: any) => b.id || b.Ma
            )
            const rawUnits =
              (await budgetService.getUnitByBlock({
                blockIds: blockIdsToFetch,
              })) || []
            unitsForBlocksWithoutSelection = rawUnits.map((u: any) => ({
              id: u.id,
              Ma: u.id,
              Ten: u.name || u.unitName || "",
              blockId: u.blockId,
            }))
          }

          finalUnits = [
            ...selectedUnitsForSelectedBlocks,
            ...unitsForBlocksWithoutSelection,
          ]
        }

        // Deduplicate finalUnits by unit ID
        const uniqueUnitsMap = new Map<any, any>()
        finalUnits.forEach((p) => {
          const uid = p.id || p.Ma
          if (uid != null) {
            uniqueUnitsMap.set(String(uid), p)
          }
        })
        finalUnits = Array.from(uniqueUnitsMap.values())

        const formattedBlocks = finalBlocks.length
          ? JSON.stringify(
            finalBlocks.map((t) => ({
              Ma: t.id || t.Ma,
              Ten: t.description || t.Ten || t.name || "",
            }))
          )
          : null
        const formattedUnits = finalUnits.length
          ? JSON.stringify(
            finalUnits.map((p) => ({
              Ma: p.id || p.Ma,
              Ten: p.name || p.Ten || "",
            }))
          )
          : null

        let formattedProjects: string | null = null
        const selectedProj = projects.find((p) => p.id === values.projectId)
        if (selectedProj) {
          formattedProjects = JSON.stringify([
            { Ma: selectedProj.id, Ten: selectedProj.name },
          ])
        } else if (!formattedProjects && values.projectId) {
          formattedProjects = JSON.stringify([
            { Ma: values.projectId, Ten: "" },
          ])
        }

        // Allocations — send amount directly (no ratio)
        const { budgetAllocations, wbsList } = buildAllocationPayload()

        const { discountType: dt, ...cleanValues } = values
        if (discountType === "percentage") cleanValues.cashAmount = 0
        else cleanValues.discountRate = 0
        console.log(cleanValues, discountType, values)
        const payload: any = {
          ...cleanValues,
          id: mode === "edit" ? initialData?.id : undefined,
          startDate: cleanValues.startDate?.startOf("day").toISOString(),
          endDate: cleanValues.endDate?.endOf("day").toISOString(),
          scopeBlocks: formattedBlocks,
          scopeUnits: formattedUnits,
          budgetAllocations,
          wbsList,
          isDraft,
        }

        if (mode === "create") {
          // For create mode: pass payload to onSave which handles create + returns id for upload
          console.log(payload)
          await onSave({ ...payload, _attachmentTabRef: attachmentTabRef })
        } else {
          await onSave(payload)
        }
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
      if (mode === "detail")
        return L("BUDGET_PROMOTION_DETAIL_TITLE")
      if (mode === "edit")
        return L("BUDGET_PROMOTION_EDIT_TITLE")
      if (mode === "copy")
        return L("BUDGET_PROMOTION_COPY_TITLE")
      return L("BUDGET_PROMOTION_CREATE_TITLE")
    }

    return (
      <Modal
        open={visible}
        title={
          <div style={{ fontWeight: 700, fontSize: 18 }}>{getModalTitle()}</div>
        }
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
            {L("PROMOTIONS_TAB_INFO")}
          </div>
          <div
            className={`tab-item ${activeTab === "allocation" ? "active" : ""}`}
            onClick={() => setActiveTab("allocation")}
          >
            {L("PROMOTIONS_TAB_ALLOCATION")}
          </div>
          <div
            className={`tab-item ${activeTab === "wbs" ? "active" : ""}`}
            onClick={() => setActiveTab("wbs")}
          >
            {L("PROMOTIONS_TAB_WBS")}
          </div>
          {mode !== "create" && <div
            className={`tab-item ${activeTab === "attachment" ? "active" : ""}`}
            onClick={() => { setActiveTab("attachment"); setAttachmentTabMounted(true) }}
          >
            {L("TAB_ATTACHMENT")}
          </div>}
          {showUsageTab && (
            <div
              className={`tab-item ${activeTab === "usage" ? "active" : ""}`}
              onClick={() => { setActiveTab("usage"); setUsageTabMounted(true) }}
            >
              {L("PROMOTIONS_TAB_USAGE")}
            </div>
          )}
          {mode !== "create" && (
            <div
              className={`tab-item ${activeTab === "history" ? "active" : ""}`}
              onClick={() => setActiveTab("history")}
            >
              {L("PROMOTIONS_TAB_HISTORY")}
            </div>
          )}
        </div>

        <Form
          form={form}
          layout="vertical"
          disabled={isDetail}
          style={{
            maxHeight: "calc(100vh - 250px)",
            overflowY: "auto",
            paddingRight: 8,
          }}
        >
          {/* Tab 1: Info */}
          <div style={{ display: activeTab === "info" ? "block" : "none" }}>
            <PromotionInfoTab
              form={form}
              budgetStore={budgetStore}
              phases={phases}
              projects={projects}
              activeProjectId={activeProjectId}
              selectedBlocks={selectedBlocks}
              selectedProducts={selectedProducts}
              discountType={discountType}
              setDiscountType={setDiscountType}
              handleTownshipChange={handleTownshipChange}
              handlePhaseChange={handlePhaseChange}
              handleProjectChange={handleProjectChange}
              handleMappingChange={handleMappingChange}
              handleTotalBudgetChange={handleTotalBudgetChange}
              isDetail={isDetail}
              mode={mode}
              initialData={
                budgetStore.promotionDetail &&
                  budgetStore.promotionDetail.id === initialData?.id
                  ? budgetStore.promotionDetail
                  : initialData
              }
              budgetTypes={budgetTypes}
              availabilityMap={availabilityMap}
              isScopeLoading={isScopeLoading}
            />
          </div>

          {/* Tab 2: Allocation */}
          <div
            style={{ display: activeTab === "allocation" ? "block" : "none" }}
          >
            <BudgetAllocationCard
              budgetTypes={budgetTypes}
              amounts={amounts}
              totalBudget={totalBudget}
              isDetail={isDetail}
              mode={mode}
              handleAmountChange={handleAmountChange}
              availabilityMap={availabilityMap}
            />
          </div>

          {/* Tab 2: WBS */}
          <div style={{ display: activeTab === "wbs" ? "block" : "none" }}>
            <BudgetWbsTab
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

          {/* Tab 3: Attachment */}
          {mode !== "create" && <div
            style={{ display: activeTab === "attachment" ? "block" : "none" }}
          >
            {attachmentTabMounted && (
              <PromotionAttachmentTab
                ref={attachmentTabRef}
                promotionId={budgetStore.promotionDetail?.uniqueId}
                isDetail={isDetail}
              />
            )}
          </div>}

          {/* Tab: Usage (booking/hợp đồng sử dụng CTKM) */}
          {showUsageTab && (
            <div style={{ display: activeTab === "usage" ? "block" : "none" }}>
              {usageTabMounted && <PromotionUsageTab promotionId={initialData?.id} />}
            </div>
          )}

          {/* Tab 4: History */}
          {mode !== "create" && (
            <div
              style={{ display: activeTab === "history" ? "block" : "none" }}
            >
              <BudgetHistoryTab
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
          {mode === "detail" && isGranted(appPermissions.budgetPromotion.update) && (
            <Button className="btn-budget-primary" onClick={onEdit}>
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

export default ModalCreateEditPromotion
