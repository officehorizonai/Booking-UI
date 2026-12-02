import budgetService from "@services/budget/budgetService"
import { useEffect, useState } from "react"

export enum PromotionUsageSourceType {
  Booking = 1,
  Contract = 2,
}

/** Trạng thái hiển thị: Active -> Reserve, các trường hợp còn lại -> Consume */
export enum PromotionUsageDisplayStatus {
  Reserve = "Reserve",
  Consume = "Consume",
}

export type PromotionUsageSummary = {
  totalBudget: number
  quota: number
  usedQuota: number
  remainingQuota: number
  totalReserved: number
  totalReleased: number
  totalConsumed: number
  totalReversed: number
  netReserved: number
  netConsumed: number
  remainingBudget: number
}

export type PromotionUsageItem = {
  uniqueId: string
  /** Mã căn lên BK, DA */
  unitCode: string
  /** Số tiền sử dụng CTKM */
  amount: number
  /** Booking / Hợp đồng — suy ra từ `status` */
  sourceType: PromotionUsageSourceType
  /** Trạng thái gốc từ BE: "Active" | "Consume" */
  status: string
  /** Số lượt BK/LS/CRM call về budget */
  version: number
  businessReferenceId?: string
  creationTime?: string
  /** Thời gian tại lượt call cuối cùng */
  lastCallTime?: string
}

export const getUsageDisplayStatus = (status?: string) =>
  status === "Active"
    ? PromotionUsageDisplayStatus.Reserve
    : PromotionUsageDisplayStatus.Consume

const toUsageItem = (item: any): PromotionUsageItem => ({
  ...item,
  // BE không trả loại riêng: Active = Booking, Consume = Hợp đồng
  sourceType:
    item.status === "Active" ? PromotionUsageSourceType.Booking : PromotionUsageSourceType.Contract,
  // BE hiện chỉ trả creationTime — dùng lastModificationTime nếu BE bổ sung
  lastCallTime: item.lastModificationTime ?? item.creationTime,
})

/** Lấy thông tin chung + danh sách booking/hợp đồng sử dụng CTKM */
export const usePromotionUsage = (promotionId?: number | string) => {
  const [summary, setSummary] = useState<PromotionUsageSummary | null>(null)
  const [items, setItems] = useState<PromotionUsageItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!promotionId) return
    let cancelled = false

    const fetchData = async () => {
      setIsLoading(true)
      try {
        const res = await budgetService.getPromotionBudgetSummary(promotionId)
        if (cancelled) return
        const { activeUsages, ...rest } = res || {}
        setSummary(rest as PromotionUsageSummary)
        setItems((activeUsages || []).map(toUsageItem))
      } catch (e) {
        console.error(e)
        if (!cancelled) {
          setSummary(null)
          setItems([])
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    fetchData()

    return () => {
      cancelled = true
    }
  }, [promotionId])

  return { summary, items, isLoading }
}
