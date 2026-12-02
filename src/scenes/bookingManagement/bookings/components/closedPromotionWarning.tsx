import { L } from "@lib/abpUtility"
import React from "react"

/**
 * "CTKM đã đóng" = CTKM đã lưu trên booking (getDetail.budgetPromotionPrograms)
 * nhưng KHÔNG còn trong response GetApplicablePromotions.
 * Khi cột Số tiền của CTKM này thay đổi so với lúc lưu → dùng ngân sách phát sinh
 * sau thời điểm đóng → cảnh báo và không cho lưu.
 */

/** Số tiền hiển thị ở cột Số tiền của 1 promotion */
export const getPromotionAmount = (p: any) => Number(p?.cashAmount || p?.amount || 0)

/**
 * Nội dung cảnh báo. Chuỗi dịch chứa {0} là tên CTKM, tách ra để tô màu primary + bold.
 */
export const renderClosedBudgetWarning = (programName: string) => {
  const template = L("BOOKING_PROMOTION_CLOSED_BUDGET_CHANGED_WARNING")
  const [before, after = ""] = template.split("{0}")
  return (
    <span>
      {before}
      <span className="text-primary" style={{ fontWeight: 700 }}>
        {programName}
      </span>
      {after}
    </span>
  )
}

export interface ClosedPromotionDeviation {
  id: any
  programName: string
  savedAmount: number
  currentAmount: number
}

/**
 * Tìm các CTKM đã đóng có số tiền hiện tại lệch so với số tiền đã lưu.
 * - Chỉ xét item trong detail mà không có trong applicable list.
 * - Untick (số tiền hiện tại = 0) không tính là lệch.
 * - Số tiền không đổi không tính là lệch.
 */
export const findClosedPromotionDeviations = (
  savedPromotions: any[] | undefined,
  applicablePromotions: any[] | undefined,
  currentPromotions: any[] | undefined
): ClosedPromotionDeviation[] => {
  const applicableIds = new Set((applicablePromotions ?? []).map((p: any) => p.id))
  const currentById = new Map((currentPromotions ?? []).map((p: any) => [p.id, p]))
  return (savedPromotions ?? [])
    .map((saved: any) => {
      const id = saved.budgetPromotionProgramId ?? saved.id
      if (applicableIds.has(id)) return null
      const current = currentById.get(id)
      const currentAmount = current ? getPromotionAmount(current) : 0
      const savedAmount = getPromotionAmount(saved)
      if (currentAmount <= 0 || currentAmount === savedAmount) return null
      return {
        id,
        programName: saved.programName ?? current?.programName ?? "",
        savedAmount,
        currentAmount,
      }
    })
    .filter(Boolean) as ClosedPromotionDeviation[]
}
