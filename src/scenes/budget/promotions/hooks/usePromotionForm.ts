import { useState, useEffect } from "react"
import { FormInstance } from "antd"
import budgetService from "@services/budget/budgetService"
import BudgetStore from "@stores/budget/budgetStore"
import { ProgramStatusEnum } from "@lib/enum"

export type DiscountType = "percentage" | "cash"
export type WbsRow = { id: string; wbsCode: string; percentage: number }
export type WbsMap = { [code: string]: WbsRow[] }
export type AmountMap = { [code: string]: number }

// ─── Scope parsers ────────────────────────────────────────────────────────────


export function parseScopeBlocks(data: any): any[] {
  if (!data?.scopeBlocks) return []
  try {
    const arr = JSON.parse(data.scopeBlocks)
    return arr.map((item: any) => ({
      id: Number(item.Ma),
      name: item.Ten || "",
      codeSAP: item.MaSAP || "",
      Ma: Number(item.Ma),
      Ten: item.Ten || "",
    }))
  } catch {
    console.error("Error parsing scopeBlocks")
    return []
  }
}

export function parseScopeUnits(data: any): any[] {
  if (!data?.scopeUnits) return []
  try {
    const arr = JSON.parse(data.scopeUnits)
    return arr.map((item: any) => ({
      id: item.Ma?.toString(),
      name: item.Ten || "",
      blockName: item.blockName || "",
      codeSAP: item.MaSAP || "",
      blockId: item.blockId,
      Ma: item.Ma?.toString(),
      Ten: item.Ten || "",
    }))
  } catch {
    console.error("Error parsing scopeUnits")
    return []
  }
}

// ─── Budget type helpers ──────────────────────────────────────────────────────

function mapCategoryAllocsToBudgetTypes(cats: any[]) {
  return cats.map((item: any) => ({
    code: item.budgetType,
    name: item.displayName || item.budgetType,
    displayName: item.displayName || item.budgetType,
    isActive: true,
  }))
}

function mapCategoryAllocsToAmounts(cats: any[]) {
  const amounts: AmountMap = {}
  const allocations: AmountMap = {}
  const total = cats.reduce((sum: number, item: any) => sum + (item.promotionAmount || 0), 0)
  cats.forEach((item: any) => {
    const amt = item.promotionAmount || 0
    amounts[item.budgetType] = amt
    allocations[item.budgetType] = total > 0 ? (amt / total) * 100 : 0
  })
  return { amounts, allocations, total }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UsePromotionFormOptions {
  budgetStore: BudgetStore
  form: FormInstance
  mode: "create" | "edit" | "copy" | "detail"
}

export function usePromotionForm({ budgetStore, form, mode }: UsePromotionFormOptions) {
  const [phases, setPhases] = useState<any[]>([])
  const [budgetTypes, setBudgetTypes] = useState<any[]>([])
  const [projects, setProjects] = useState<any[]>([])

  const [selectedBlocks, setSelectedBlocks] = useState<any[]>([])
  const [selectedProducts, setSelectedProducts] = useState<any[]>([])

  const [allocations, setAllocations] = useState<AmountMap>({})
  const [amounts, setAmounts] = useState<AmountMap>({})
  const [wbsLists, setWbsLists] = useState<WbsMap>({})
  const [totalBudget, setTotalBudget] = useState<number>(0)
  const [discountType, setDiscountType] = useState<DiscountType>("percentage")

  const [wbsOptions, setWbsOptions] = useState<any[]>([])

  // ── On mount: load global lookups ──────────────────────────────────────────

  useEffect(() => {
    budgetStore.getTownShips()
    budgetService.getAllWbs({ maxResultCount: 10000, isActive: true })
      .then((res) => setWbsOptions(Array.isArray(res) ? res : (res?.items || [])))
      .catch(console.error)
  }, [])

  async function loadProjectsByTownship(townshipId: number) {
    if (townshipId && budgetStore) {
      const res = await budgetStore.getProjectByTownship({ townshipId })
      setProjects(res || [])
    } else {
      setProjects([])
    }
  }

  // ── Load phases + optional phase budget types ──────────────────────────────

  async function loadTownshipDependents(tsId: number, currentPhaseId?: string) {
    try {
      const phaseRes = await budgetService.getMasterPhaseAllocations({
        townshipId: tsId,
        includeCategoryAllocations: true,
      })
      const phasesList: any[] = phaseRes || []
      setPhases(phasesList)

      if (currentPhaseId) {
        const found = phasesList.find((p) => p.phaseId === currentPhaseId || p.id === currentPhaseId)
        if (found?.categoryAllocations) {
          setBudgetTypes(mapCategoryAllocsToBudgetTypes(found.categoryAllocations))
        }
      }

      if (mode === "create") {
        setAllocations({})
        setAmounts({})
        setWbsLists({})
      }
    } catch (err) {
      console.error(err)
      setBudgetTypes([])
      if (mode === "create") {
        setAllocations({})
        setAmounts({})
        setWbsLists({})
      }
    }
  }

  // ── Reset all state ────────────────────────────────────────────────────────

  function resetAll() {
    setPhases([])
    setBudgetTypes([])
    setProjects([])
    setSelectedBlocks([])
    setSelectedProducts([])
    setAllocations({})
    setAmounts({})
    setWbsLists({})
    setTotalBudget(0)
    setDiscountType("percentage")
  }

  // ── Populate from existing data (edit/copy/detail) ─────────────────────────

  async function populateFromData(data: any) {
    setTotalBudget(data.totalBudget || 0)

    // Load blocks & units từ API dựa vào id parse từ scope JSON
    // (giống cách ModalCreateEditPhase dùng unitMappings để filter từ API)
    await populateScopeFromApi(data)

    // Allocations
    const allocMap: AmountMap = {}
    const amountMap: AmountMap = {}
    const list = data.allocations || data.Allocations || []
    list.forEach((al: any) => {
      const pct = al.percentage || 0
      allocMap[al.budgetTypeCode] = pct
      amountMap[al.budgetTypeCode] = Math.round((data.totalBudget || 0) * pct / 100)
    })
    setAllocations(allocMap)
    setAmounts(amountMap)

    // WBS
    const wbsMap: WbsMap = {}
    if (data.wbsList) {
      data.wbsList.forEach((w: any, idx: number) => {
        if (!wbsMap[w.budgetType]) wbsMap[w.budgetType] = []
        wbsMap[w.budgetType].push({
          id: w.id || `wbs-init-${idx}`,
          wbsCode: w.wbsCode,
          percentage: w.percentage,
        })
      })
    }
    setWbsLists(wbsMap)

    // Discount type
    const hasCash = data.cashAmount && data.cashAmount > 0
    const hasRate = data.discountRate && data.discountRate > 0
    const type: DiscountType = hasCash && !hasRate ? "cash" : "percentage"
    setDiscountType(type)
  }

  // Parse danh sách id từ scope JSON string
  function parseScopeBlockIds(data: any): number[] {
    if (!data?.scopeBlocks) return []
    try {
      const arr = JSON.parse(data.scopeBlocks)
      return arr.map((item: any) => Number(item.Ma)).filter(Boolean)
    } catch {
      return []
    }
  }

  function parseScopeUnitIds(data: any): string[] {
    if (!data?.scopeUnits) return []
    try {
      const arr = JSON.parse(data.scopeUnits)
      return arr.map((item: any) => String(item.Ma)).filter(Boolean)
    } catch {
      return []
    }
  }

  // Gọi API lấy data đầy đủ của block/unit dựa vào id — giống cách Phase làm
  async function populateScopeFromApi(data: any) {
    const blockIds = parseScopeBlockIds(data)
    const unitIds = new Set(parseScopeUnitIds(data))

    if (blockIds.length === 0) {
      setSelectedBlocks([])
      setSelectedProducts([])
      return
    }

    try {
      // Lấy toàn bộ blocks của project rồi filter theo blockIds đã lưu
      const projectBlocks = await budgetService.getBlockByProject({
        projectIds: data.projectId,
      })

      const selBlocks = (projectBlocks || []).filter((b: any) =>
        blockIds.includes(b.id)
      )

      // Lấy toàn bộ units của các block đã chọn rồi filter theo unitIds đã lưu
      const allUnits =
        selBlocks.length > 0
          ? await budgetService.getUnitByBlock({
            blockIds: selBlocks.map((b: any) => b.id),
          })
          : []

      const selProducts = (allUnits || [])
        .filter((u: any) => unitIds.has(String(u.id)))
        .map((u: any) => {
          const block = (projectBlocks || []).find((b: any) => b.id === u.blockId)
          return {
            ...u,
            blockName: u.blockName || block?.name || "",
          }
        })

      setSelectedBlocks(selBlocks)
      setSelectedProducts(selProducts)
    } catch (err) {
      console.error("Error populating scope from API:", err)
      // Fallback về parse từ JSON nếu API lỗi
      setSelectedBlocks(parseScopeBlocks(data))
      setSelectedProducts(parseScopeUnits(data))
    }
  }

  // ── Event handlers ─────────────────────────────────────────────────────────

  function handleTownshipChange(value: number) {
    setPhases([])
    setBudgetTypes([])
    setAllocations({})
    setAmounts({})
    setWbsLists({})
    setSelectedBlocks([])
    setSelectedProducts([])
    setProjects([])
    form.setFieldsValue({ phaseId: undefined, projectId: undefined, totalBudget: undefined })
    loadTownshipDependents(value)
    loadProjectsByTownship(value)
  }

  function handlePhaseChange(value: string) {
    const found = phases.find((p) => p.phaseId === value || p.id === value)
    if (found?.categoryAllocations) {
      const cats = found.categoryAllocations
      setBudgetTypes(mapCategoryAllocsToBudgetTypes(cats))
      const { amounts: a, allocations: al, total } = mapCategoryAllocsToAmounts(cats)
      setAmounts(a)
      setAllocations(al)
      setTotalBudget(total)
      form.setFieldsValue({ totalBudget: total })
    } else {
      setBudgetTypes([])
      setAmounts({})
      setAllocations({})
      setTotalBudget(0)
      form.setFieldsValue({ totalBudget: 0 })
    }
    setWbsLists({})
  }

  function handleProjectChange(_value: number) {
    setSelectedBlocks([])
    setSelectedProducts([])
  }

  function handleMappingChange(blocks: any[], products: any[]) {
    setSelectedBlocks(blocks)
    setSelectedProducts(products)
  }

  function handleAmountChange(code: string, value: number | null) {
    const amt = value || 0
    setAmounts((prev) => ({ ...prev, [code]: amt }))
    const pct = totalBudget > 0 ? (amt / totalBudget) * 100 : 0
    setAllocations((prev) => ({ ...prev, [code]: pct }))
    if (amt > 0 && (!wbsLists[code] || wbsLists[code].length === 0)) {
      setWbsLists((prev) => ({
        ...prev,
        [code]: [{ id: `wbs-${Date.now()}`, wbsCode: "", percentage: 100 }],
      }))
    }
  }

  function handleTotalBudgetChange(val: number | null) {
    const tb = val || 0
    setTotalBudget(tb)
    setAmounts((prev) => {
      const updated = { ...prev }
      budgetTypes.forEach((t) => {
        const pct = allocations[t.code] || 0
        updated[t.code] = Math.round(tb * pct / 100)
      })
      return updated
    })
  }

  // ── WBS handlers ───────────────────────────────────────────────────────────

  function addWbsRow(code: string) {
    setWbsLists((prev) => {
      const existing = prev[code] || []
      const usedPct = existing.reduce((sum, w) => sum + (w.percentage || 0), 0)
      const remaining = Math.max(0, Math.round((100 - usedPct) * 100000000) / 100000000)
      return {
        ...prev,
        [code]: [...existing, { id: `wbs-${Date.now()}`, wbsCode: "", percentage: remaining }],
      }
    })
  }

  function removeWbsRow(code: string, id: string) {
    setWbsLists((prev) => ({
      ...prev,
      [code]: (prev[code] || []).filter((w) => w.id !== id),
    }))
  }

  function handleWbsFieldChange(code: string, id: string, field: "wbsCode" | "percentage", value: any) {
    setWbsLists((prev) => ({
      ...prev,
      [code]: (prev[code] || []).map((w) => (w.id === id ? { ...w, [field]: value } : w)),
    }))
  }

  // ── Utility ────────────────────────────────────────────────────────────────

  function sumAmounts() {
    return Object.values(amounts).reduce((sum, v) => sum + v, 0)
  }

  function sumWbsPercentage(code: string) {
    return (wbsLists[code] || []).reduce((sum, w) => sum + (w.percentage || 0), 0)
  }



  // ── Payload builder ────────────────────────────────────────────────────────

  async function buildSavePayload(values: any, initialData: any | undefined) {
    let finalBlocks = [...selectedBlocks]
    let finalUnits = [...selectedProducts]

    // Fallback: load all blocks of selected project if none chosen
    if (finalBlocks.length === 0 && values.projectId) {
      const blocks = await budgetService.getBlockByProject({ projectIds: values.projectId })
      finalBlocks = (blocks || []).map((b: any) => ({
        id: b.id, Ma: b.id, Ten: b.name || b.blockName || "", projectId: b.projectId,
      }))
    }

    // Fallback: load all units of selected blocks if none chosen
    if (finalUnits.length === 0 && finalBlocks.length > 0) {
      const blockIds = finalBlocks.map((b) => b.id || b.Ma)
      const units = await budgetService.getUnitByBlock({ blockIds })
      finalUnits = (units || []).map((u: any) => ({
        id: u.id, Ma: u.id, Ten: u.name || u.unitName || "", blockId: u.blockId,
      }))
    }

    const formattedBlocks = finalBlocks.length
      ? JSON.stringify(finalBlocks.map((t) => ({ Ma: t.id || t.Ma, Ten: t.name || t.Ten || "" })))
      : null
    const formattedUnits = finalUnits.length
      ? JSON.stringify(finalUnits.map((p) => ({ Ma: p.id || p.Ma, Ten: p.name || p.Ten || "" })))
      : null

    // Format project scope — now just use projectId directly (no scopeProjects JSON)
    // projectId is already in cleanValues from form values

    // Allocations list
    const allocationList = Object.entries(amounts)
      .filter(([, amt]) => amt > 0)
      .map(([code, amt]) => ({
        budgetTypeCode: code,
        percentage: totalBudget > 0 ? (amt / totalBudget) * 100 : 0,
      }))

    // WBS list
    const wbsListFormatted: any[] = []
    Object.entries(wbsLists).forEach(([code, list]) => {
      if ((amounts[code] || 0) > 0) {
        list.forEach((w) => wbsListFormatted.push({ budgetType: code, wbsCode: w.wbsCode, percentage: w.percentage }))
      }
    })

    const { discountType: dt, ...cleanValues } = values
    if (dt === "percentage") cleanValues.cashAmount = 0
    else cleanValues.discountRate = 0

    return {
      ...cleanValues,
      id: mode === "edit" ? initialData?.id : undefined,
      startDate: cleanValues.startDate?.startOf("day").toISOString(),
      endDate: cleanValues.endDate?.endOf("day").toISOString(),
      scopeBlocks: formattedBlocks,
      scopeUnits: formattedUnits,
      allocations: allocationList,
      wbsList: wbsListFormatted,
      status: mode === "copy" ? ProgramStatusEnum.Draft : (initialData?.status ?? ProgramStatusEnum.Draft),
      approvalStatus: mode === "copy" ? "Pending" : (initialData?.approvalStatus ?? "Pending"),
    }
  }

  return {
    // State
    phases, budgetTypes, projects,
    selectedBlocks, selectedProducts,
    allocations, amounts, wbsLists, totalBudget, discountType, setDiscountType,
    wbsOptions,
    // Loaders
    loadTownshipDependents, loadProjectsByTownship, resetAll, populateFromData,
    // Handlers
    handleTownshipChange, handlePhaseChange, handleProjectChange, handleMappingChange,
    handleAmountChange, handleTotalBudgetChange,
    addWbsRow, removeWbsRow, handleWbsFieldChange,
    // Utilities
    sumAmounts, sumWbsPercentage, buildSavePayload,
  }
}
