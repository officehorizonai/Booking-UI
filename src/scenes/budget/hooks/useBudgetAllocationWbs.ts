import { useState } from "react"
import { message } from "antd"
import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"
import budgetService from "@services/budget/budgetService"

export type WbsRow = { id: string; wbsCode: string; percentage: number }
export type AmountMap = { [code: string]: string | number }
export type WbsMap = { [code: string]: WbsRow[] }

export type AllocationValidationResult = {
  /** true nếu hợp lệ */
  valid: boolean
  /** Tab đầu tiên có lỗi, hoặc null nếu hợp lệ */
  failedTab: "info" | "wbs" | null
}

export function useBudgetAllocationWbs() {
  const [amounts, setAmounts] = useState<AmountMap>({})
  const [wbsLists, setWbsLists] = useState<WbsMap>({})
  const [totalBudget, setTotalBudget] = useState<number>(0)
  const [wbsOptions, setWbsOptions] = useState<any[]>([])

  const loadWbsOptions = async () => {
    try {
      const res = await budgetService.getAllWbs({ maxResultCount: 10000, isActive: true })
      const items = Array.isArray(res) ? res : (res?.items || [])
      setWbsOptions(items)
    } catch (error) {
      console.error(error)
      setWbsOptions([])
    }
  }

  const resetAllocation = () => {
    setAmounts({})
    setWbsLists({})
    setTotalBudget(0)
  }

  const populateFromAllocations = (data: any) => {
    setTotalBudget(data.totalBudget || 0)

    const amountMap: AmountMap = {}
    const allocs = data.budgetAllocations || data.allocations || data.Allocations || []
    allocs.forEach((al: any) => {
      let amt = 0
      if (al.amount !== undefined && al.amount !== null) {
        amt = al.amount
      } else if (al.percentage !== undefined && al.percentage !== null) {
        amt = Math.round((data.totalBudget || 0) * al.percentage / 100)
      }
      amountMap[al.budgetTypeCode] = amt
    })
    setAmounts(amountMap)

    const wbsMap: WbsMap = {}
    if (data.wbsList) {
      data.wbsList.forEach((w: any, idx: number) => {
        const code = w.budgetTypeCode || w.budgetType
        if (code) {
          if (!wbsMap[code]) wbsMap[code] = []
          wbsMap[code].push({
            id: w.id || `wbs-init-${idx}`,
            wbsCode: w.wbsCode,
            percentage: w.percentage,
          })
        }
      })
    }
    setWbsLists(wbsMap)

    return { amountMap, allocs }
  }

  const handleAmountChange = (code: string, value: string | number | null) => {
    const amt = Number(value) || 0
    setAmounts((prev) => ({ ...prev, [code]: amt }))
    if (amt > 0) {
      setWbsLists((prev) => {
        if (!prev[code] || prev[code].length === 0) {
          return { ...prev, [code]: [{ id: `wbs-${Date.now()}`, wbsCode: "", percentage: 100 }] }
        }
        return prev
      })
    } else {
      // Quỹ về 0 -> không còn hiển thị ở activeFunds nữa. Xoá luôn các dòng WBS
      // đã chọn của quỹ này để nhả (unblock) các mã WBS đó cho quỹ khác dùng lại.
      setWbsLists((prev) => {
        if (!prev[code] || prev[code].length === 0) return prev
        return { ...prev, [code]: [] }
      })
    }
  }

  const handleTotalBudgetChange = (val: string | number | null) => {
    setTotalBudget(Number(val) || 0)
  }

  const addWbsRow = (code: string) => {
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

  const removeWbsRow = (code: string, id: string) => {
    setWbsLists((prev) => ({
      ...prev,
      [code]: (prev[code] || []).filter((w) => w.id !== id),
    }))
  }

  const handleWbsFieldChange = (code: string, id: string, field: "wbsCode" | "percentage", value: any) => {
    setWbsLists((prev) => ({
      ...prev,
      [code]: (prev[code] || []).map((w) => (w.id === id ? { ...w, [field]: value } : w)),
    }))
  }

  const sumAmounts = () => Object.values(amounts).reduce<number>((sum, v) => sum + (Number(v) || 0), 0)

  const sumWbsPercentage = (code: string) =>
    (wbsLists[code] || []).reduce((sum, w) => sum + (w.percentage || 0), 0)

  const validateAllocation = (
    budgetTypes: any[],
    availabilityMap?: { [code: string]: { available: number } }
  ): AllocationValidationResult => {
    const totalAllocAmount = sumAmounts()
    if (totalAllocAmount !== totalBudget && budgetTypes.length > 0) {
      message.error(
        `${L("PROMOTIONS_ALLOCATION_VALID")} (${L("BUDGET_ADJ_REQ_CURRENT")}: ${totalAllocAmount.toLocaleString("vi-VN")} / ${formatNumber(totalBudget)})`
      )
      return { valid: false, failedTab: "info" }
    }

    let amountLimitValid = true
    budgetTypes.forEach((t) => {
      const amt = Number(amounts[t.code]) || 0
      // Giới hạn theo phần còn có thể phân bổ (available) nếu có dữ liệu chi tiết,
      // ngược lại fallback về ngân sách phân bổ cho quỹ (commissionAmount).
      const hasAvailable =
        availabilityMap && availabilityMap[t.code] && availabilityMap[t.code].available !== undefined
      const limit = hasAvailable ? availabilityMap![t.code].available : t.commissionAmount
      if (limit !== undefined && amt > limit) {
        message.error(`${L("PROMOTIONS_ALLOCATION_FOR_FUND")} ${t.code} (${amt.toLocaleString("vi-VN")} VNĐ) ${L("BUDGET_ALLOCATION_LIMIT_EXCEEDED")} (${Number(limit).toLocaleString("vi-VN")} VNĐ)`)
        amountLimitValid = false
      }
    })
    if (!amountLimitValid) return { valid: false, failedTab: "info" }

    let wbsValid = true
    Object.entries(amounts).forEach(([code, amt]) => {
      if (Number(amt) > 0) {
        const sumWbs = sumWbsPercentage(code)
        if (sumWbs !== 100) {
          message.error(L("PROMOTIONS_WBS_VALIDATION_ALERT").replace("{0}", code).replace("{1}", String(sumWbs)))
          wbsValid = false
        }
        const list = wbsLists[code] || []
        if (list.some((w) => !w.wbsCode?.trim())) {
          message.error(L("PROMOTIONS_WBS_EMPTY_ALERT").replace("{0}", code))
          wbsValid = false
        }
      }
    })
    if (!wbsValid) return { valid: false, failedTab: "wbs" }

    return { valid: true, failedTab: null }
  }

  const buildAllocationPayload = () => {
    const budgetAllocations = Object.entries(amounts)
      .filter(([, amt]) => Number(amt) > 0)
      .map(([code, amt]) => ({ budgetTypeCode: code, amount: amt }))

    const wbsList: any[] = []
    Object.entries(wbsLists).forEach(([code, list]) => {
      if ((Number(amounts[code]) || 0) > 0) {
        list.forEach((w) => wbsList.push({ budgetTypeCode: code, wbsCode: w.wbsCode, percentage: w.percentage }))
      }
    })

    return { budgetAllocations, wbsList }
  }

  return {
    amounts, setAmounts,
    wbsLists, setWbsLists,
    totalBudget, setTotalBudget,
    wbsOptions,
    loadWbsOptions,
    resetAllocation,
    populateFromAllocations,
    handleAmountChange,
    handleTotalBudgetChange,
    addWbsRow,
    removeWbsRow,
    handleWbsFieldChange,
    sumAmounts,
    sumWbsPercentage,
    validateAllocation,
    buildAllocationPayload,
  }
}
