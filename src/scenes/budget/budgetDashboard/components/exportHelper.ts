import dayjs from "dayjs"
import * as XLSX from "xlsx"

interface ExportData {
  townshipName: string
  total: number
  used: number
  reserved: number
  available: number
  usedPct: number
  reservedPct: number
  availablePct: number
  phaseData: any[]
  budgetData: any[]
  categoryData: any[]
}

const formatVal = (val: number | undefined) => {
  if (val === undefined || val === null) return "0"
  return val.toLocaleString("vi-VN")
}

export const exportBudgetDashboard = (data: ExportData) => {
  const {
    townshipName,
    total,
    used,
    reserved,
    available,
    usedPct,
    reservedPct,
    availablePct,
    phaseData,
    budgetData,
    categoryData,
  } = data

  const wb = XLSX.utils.book_new()

  // Helper to apply default column widths
  const fitToColumn = (ws: XLSX.WorkSheet, colsCount: number) => {
    const wsCols: any[] = []
    for (let i = 0; i < colsCount; i++) {
      wsCols.push({ wch: 25 })
    }
    ws["!cols"] = wsCols
  }

  // 1. Sheet 1: Tổng quan
  const sheet1Data = [
    ["BÁO CÁO TỔNG QUAN SỬ DỤNG - " + townshipName.toUpperCase()],
    [],
    ["Hạng mục", "Giá trị (VNĐ)", "Tỷ lệ (%)"],
    ["Tổng ngân sách", formatVal(total), "100%"],
    ["Đã sử dụng", formatVal(used), `${usedPct.toFixed(0)}%`],
    ["Dự phòng", formatVal(reserved), `${reservedPct.toFixed(0)}%`],
    ["Còn lại", formatVal(available), `${availablePct.toFixed(0)}%`],
  ]
  const ws1 = XLSX.utils.aoa_to_sheet(sheet1Data)
  fitToColumn(ws1, 3)
  XLSX.utils.book_append_sheet(wb, ws1, "Tổng quan")

  // 2. Sheet 2: Số dư theo Phase
  const sheet2Data = [
    ["BÁO CÁO SỐ DƯ THEO PHASE - " + townshipName.toUpperCase()],
    [],
    [
      "Tên Phase",
      "Trạng thái",
      "Phân bổ (VNĐ)",
      "Đã sử dụng (VNĐ)",
      "Dự phòng (VNĐ)",
      "Còn lại (VNĐ)",
      "Tỷ lệ sử dụng (%)",
    ],
  ]
  ;(phaseData ?? []).forEach((p: any) => {
    const allocated = p.allocatedAmount ?? 0
    const usedAmt = p.consumedAmount ?? 0
    const avail = p.availableBalance ?? 0
    const resAmt = Math.max(0, allocated - usedAmt - avail)
    const pct = allocated > 0 ? ((usedAmt + resAmt) / allocated) * 100 : 0
    const statusText =
      p.status?.toString()?.toLowerCase() === "active" ||
      p.status?.toString() === "0" ||
      p.status === 0
        ? "Active"
        : "Locked"

    sheet2Data.push([
      p.phaseName || "",
      statusText,
      formatVal(allocated),
      formatVal(usedAmt),
      formatVal(resAmt),
      formatVal(avail),
      `${pct.toFixed(0)}%`,
    ])
  })
  const ws2 = XLSX.utils.aoa_to_sheet(sheet2Data)
  fitToColumn(ws2, 7)
  XLSX.utils.book_append_sheet(wb, ws2, "Số dư theo Phase")

  // 3. Sheet 3: Số dư theo Quỹ
  const sheet3Data = [
    ["BÁO CÁO SỐ DƯ THEO QUỸ - " + townshipName.toUpperCase()],
    [],
    [
      "Tên Quỹ",
      "Phân bổ (VNĐ)",
      "Đã sử dụng (VNĐ)",
      "Dự phòng (VNĐ)",
      "Còn lại (VNĐ)",
      "Tỷ lệ sử dụng (%)",
    ],
  ]
  ;(budgetData ?? []).forEach((b: any) => {
    const allocated = b.allocatedAmount ?? 0
    const usedAmt = b.consumedAmount ?? 0
    const avail = b.availableBalance ?? 0
    const resAmt = Math.max(0, allocated - usedAmt - avail)
    const pct = allocated > 0 ? ((usedAmt + resAmt) / allocated) * 100 : 0
    const name = b.budgetType || b.BudgetType || b.displayName || ""

    sheet3Data.push([
      name,
      formatVal(allocated),
      formatVal(usedAmt),
      formatVal(resAmt),
      formatVal(avail),
      `${pct.toFixed(0)}%`,
    ])
  })
  const ws3 = XLSX.utils.aoa_to_sheet(sheet3Data)
  fitToColumn(ws3, 6)
  XLSX.utils.book_append_sheet(wb, ws3, "Số dư theo Quỹ")

  // 4. Sheet 4: Số dư theo Hạng mục
  const sheet4Data = [
    ["BÁO CÁO SỐ DƯ THEO HẠNG MỤC PHÂN BỔ - " + townshipName.toUpperCase()],
    [],
    ["Tên Quỹ", "Chương trình Khuyến mãi (VNĐ)", "Hoa hồng Đại lý (VNĐ)"],
  ]
  ;(categoryData ?? []).forEach((c: any) => {
    const name = c.budgetType || c.BudgetType || c.displayName || ""
    sheet4Data.push([
      name,
      formatVal(c.promotionAllocated),
      formatVal(c.commissionAllocated),
    ])
  })
  const ws4 = XLSX.utils.aoa_to_sheet(sheet4Data)
  fitToColumn(ws4, 3)
  XLSX.utils.book_append_sheet(wb, ws4, "Số dư theo Hạng mục")

  XLSX.writeFile(
    wb,
    `BaoCaoNganSach_${townshipName.replace(/\s+/g, "_")}_${dayjs().format(
      "YYYYMMDD_HHmmss"
    )}.xlsx`
  )
}
