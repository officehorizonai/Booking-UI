import { useCallback, useState } from "react"
import budgetService from "@services/budget/budgetService"

export type CategoryUsageInfo = {
  /** Ngân sách được phân bổ cho loại quỹ này (phần CTKM hoặc HHĐL của category) */
  allocated: number
  /** Đã sử dụng bởi các CTKM/HHĐL khác (đã loại trừ bản ghi đang edit) */
  used: number
  /** Còn có thể phân bổ = allocated - used */
  available: number
  /** Phần đang dùng của chính bản ghi đang edit (đã cộng ngược vào available) */
  currentUsage: number
  /** Đã load dữ liệu chi tiết từ API hay chưa */
  loaded: boolean
}

export type CategoryUsageMap = { [code: string]: CategoryUsageInfo }

/**
 * Hook lấy chi tiết phân bổ theo loại quỹ (GetAllocationDetailByCategory) cho
 * từng mã quỹ và tính allocated / used / available phục vụ hiển thị + validation.
 *
 * @param kind "promotion" cho CTKM, "commission" cho HHĐL
 */
export function useCategoryAllocationDetails(kind: "promotion" | "commission") {
  const [detailsMap, setDetailsMap] = useState<{ [code: string]: any }>({})
  const [loadingDetails, setLoadingDetails] = useState(false)

  /** Gọi API cho từng fund có budgetId, lưu kết quả theo budgetType */
  const loadDetails = useCallback(
    async (funds: { budgetId: any; budgetType: string }[]) => {
      const valid = funds.filter((f) => f.budgetId && f.budgetType)
      if (valid.length === 0) {
        setDetailsMap({})
        return
      }
      setLoadingDetails(true)
      try {
        const results = await Promise.all(
          valid.map((f) =>
            budgetService
              .getAllocationDetailByCategory({ budgetId: f.budgetId, budgetType: f.budgetType })
              .then((res) => ({ code: f.budgetType, res }))
              .catch(() => ({ code: f.budgetType, res: null }))
          )
        )
        const map: { [code: string]: any } = {}
        results.forEach(({ code, res }) => {
          if (res) map[code] = res
        })
        setDetailsMap(map)
      } finally {
        setLoadingDetails(false)
      }
    },
    []
  )

  const clearDetails = useCallback(() => setDetailsMap({}), [])

  /**
   * Tính thông tin sử dụng cho một loại quỹ.
   * @param code       mã quỹ (budgetType)
   * @param allocated  ngân sách phân bổ cho phía CTKM/HHĐL của quỹ này
   * @param isEdit     true nếu đang chỉnh sửa (cần loại trừ phần của chính bản ghi)
   * @param currentRecordId id của CTKM/HHĐL đang chỉnh sửa
   */
  const getUsageInfo = useCallback(
    (
      code: string,
      allocated: number,
      isEdit: boolean,
      currentRecordId?: any
    ): CategoryUsageInfo => {
      const detail = detailsMap[code]
      const loaded = !!detail
      const usedTotal =
        kind === "promotion" ? detail?.totalPromotionAmount : detail?.totalCommissionAmount
      const list =
        (kind === "promotion" ? detail?.promotionPrograms : detail?.commissionPolicies) || []

      // Phần đang dùng của chính bản ghi đang edit -> cộng ngược để không bị tính trùng
      const currentUsage =
        isEdit && currentRecordId
          ? Number(list.find((i: any) => i.id === currentRecordId)?.allocationAmount || 0)
          : 0

      const used = Math.max(0, parseFloat((Number(usedTotal || 0) - currentUsage).toFixed(4)))
      const available = parseFloat(((Number(allocated) || 0) - used).toFixed(4))

      return { allocated: Number(allocated) || 0, used, available, currentUsage, loaded }
    },
    [detailsMap, kind]
  )

  return { detailsMap, loadingDetails, loadDetails, clearDetails, getUsageInfo }
}
