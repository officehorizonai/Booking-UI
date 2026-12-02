import dayjs from "dayjs"
import * as XLSX from "xlsx-js-style"
import { L } from "@lib/abpUtility"
import { BudgetReport, BudgetReportRow, ReportRowType } from "./reportData"
import { REPORT_COLUMN_GROUPS, leafTitle, reportUnitLabel } from "./reportColumns"

interface ExportParams {
  report: BudgetReport
  filters: { township: string; project: string; phase: string }
}

const FONT = "Arial"
const BORDER_COLOR = { rgb: "BFBFBF" }
const thinBorder = {
  top: { style: "thin", color: BORDER_COLOR },
  bottom: { style: "thin", color: BORDER_COLOR },
  left: { style: "thin", color: BORDER_COLOR },
  right: { style: "thin", color: BORDER_COLOR },
}

const AMOUNT_FMT = "#,##0;[Red]-#,##0;\"-\""
// At least 2 decimals, more when the API value has them (no rounding to 0.00%)
const PCT_FMT = "0.00##########%;[Red]-0.00##########%;\"-\""

const headerStyle = {
  font: { name: FONT, bold: true, sz: 10, color: { rgb: "FFFFFF" } },
  fill: { fgColor: { rgb: "8C111C" } },
  alignment: { horizontal: "center", vertical: "center", wrapText: true },
  border: thinBorder,
}

const codeStyle = {
  font: { name: FONT, bold: true, sz: 9, color: { rgb: "8C111C" } },
  fill: { fgColor: { rgb: "F9E7E8" } },
  alignment: { horizontal: "center", vertical: "center" },
  border: thinBorder,
}

const ROW_STYLES: Record<ReportRowType, { fill?: string; bold: boolean; color?: string }> = {
  policy: { fill: "FCE4D6", bold: true, color: "7A0E17" },
  source: { fill: "F2F2F2", bold: true },
  item: { bold: false },
  grandTotal: { fill: "8C111C", bold: true, color: "FFFFFF" },
  sourceTotal: { fill: "FDF5F5", bold: true },
}

const cellStyle = (rowType: ReportRowType, extra: any = {}) => {
  const { fill, bold, color } = ROW_STYLES[rowType]
  return {
    font: { name: FONT, sz: 10, bold, ...(color ? { color: { rgb: color } } : {}) },
    ...(fill ? { fill: { fgColor: { rgb: fill } } } : {}),
    border: thinBorder,
    alignment: { vertical: "center", ...extra.alignment },
    ...(extra.numFmt ? { numFmt: extra.numFmt } : {}),
  }
}

const flattenRows = (rows: BudgetReportRow[], depth = 0): { row: BudgetReportRow; depth: number }[] =>
  rows.flatMap((row) => [{ row, depth }, ...flattenRows(row.children ?? [], depth + 1)])

export const exportBudgetReport = ({ report, filters }: ExportParams) => {
  const leaves = REPORT_COLUMN_GROUPS.flatMap((group) => group.leaves.map((leaf) => ({ group, leaf })))
  const colCount = leaves.length + 1
  const lastCol = colCount - 1

  const aoa: any[][] = []
  const merges: XLSX.Range[] = []

  // Title + filter context
  aoa.push([{ v: L("BUDGET_REPORT_TITLE").toUpperCase(), s: { font: { name: FONT, bold: true, sz: 16, color: { rgb: "8C111C" } } } }])
  merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: lastCol } })
  const infoStyle = { font: { name: FONT, sz: 10, color: { rgb: "595959" } } }
  aoa.push([
    {
      v: `${L("BUDGET_TOWNSHIP")}: ${filters.township}   |   ${L("BUDGET_REPORT_PROJECT")}: ${filters.project}   |   ${L("BUDGET_REPORT_PHASE")}: ${filters.phase}`,
      s: infoStyle,
    },
  ])
  merges.push({ s: { r: 1, c: 0 }, e: { r: 1, c: lastCol } })
  aoa.push([
    {
      v: `${L("BUDGET_REPORT_EXPORTED_AT")}: ${dayjs().format("DD/MM/YYYY HH:mm")}   |   ${reportUnitLabel(report.currencyUnit)}`,
      s: infoStyle,
    },
  ])
  merges.push({ s: { r: 2, c: 0 }, e: { r: 2, c: lastCol } })
  aoa.push([])

  // Header: group row, sub-header row, code row
  const groupRow = 4
  const groupCells: any[] = [{ v: L("BUDGET_REPORT_COL_ITEM"), s: headerStyle }]
  const subCells: any[] = [{ v: "", s: headerStyle }]
  const codeCells: any[] = [{ v: "", s: codeStyle }]
  merges.push({ s: { r: groupRow, c: 0 }, e: { r: groupRow + 1, c: 0 } })
  let col = 1
  REPORT_COLUMN_GROUPS.forEach((group) => {
    group.leaves.forEach((leaf, i) => {
      groupCells.push({ v: i === 0 ? L(group.titleKey) : "", s: headerStyle })
      subCells.push({ v: group.leaves.length === 1 ? "" : leafTitle(group, leaf), s: headerStyle })
      codeCells.push({ v: leaf.code, s: codeStyle })
    })
    if (group.leaves.length === 1) {
      merges.push({ s: { r: groupRow, c: col }, e: { r: groupRow + 1, c: col } })
    } else {
      merges.push({ s: { r: groupRow, c: col }, e: { r: groupRow, c: col + group.leaves.length - 1 } })
    }
    col += group.leaves.length
  })
  aoa.push(groupCells, subCells, codeCells)

  // Excel row number (1-based) of every report row, needed to build formulas
  const policyEntries = flattenRows(report.policies)
  const firstDataRow = aoa.length + 1
  const excelRowOf = new Map<string, number>()
  policyEntries.forEach(({ row }, i) => excelRowOf.set(row.key, firstDataRow + i))
  report.totals.forEach((row, i) => excelRowOf.set(row.key, firstDataRow + policyEntries.length + 1 + i))

  const colOf = (key: string) =>
    XLSX.utils.encode_col(1 + leaves.findIndex(({ leaf }) => leaf.key === key))

  // =SUM(D10:D16) when the referenced rows are contiguous, otherwise =SUM(D9,D17,D18)
  const sumFormula = (col: string, rowNumbers: number[]) => {
    if (!rowNumbers.length) return undefined
    const contiguous = rowNumbers.every((r, i) => i === 0 || r === rowNumbers[i - 1] + 1)
    return contiguous
      ? `SUM(${col}${rowNumbers[0]}:${col}${rowNumbers[rowNumbers.length - 1]})`
      : `SUM(${rowNumbers.map((r) => `${col}${r}`).join(",")})`
  }

  const sourceRows = policyEntries.filter(({ row }) => row.rowType === "source").map(({ row }) => row)

  // Rows this row is the sum of (empty for leaf rows, which keep raw values)
  const referencedRows = (row: BudgetReportRow): BudgetReportRow[] => {
    if (row.rowType === "grandTotal") return report.policies
    if (row.rowType === "sourceTotal") return sourceRows.filter((s) => s.sourceCode === row.sourceCode)
    return row.children ?? []
  }

  const cellFormula = (row: BudgetReportRow, key: string, excelRow: number) => {
    // API has not calculated usage yet -> keep the cell empty like the screen instead of 2J = 2B
    if ((key === "totalUsage" || key === "saving") && row[key] == null) return undefined
    if (key === "totalUsage") {
      return `${colOf("spaAmount")}${excelRow}+${colOf("depositAmount")}${excelRow}+${colOf("stockAmount")}${excelRow}`
    }
    if (key === "saving") return `${colOf("budgetAmount")}${excelRow}-${colOf("totalUsage")}${excelRow}`
    return sumFormula(
      colOf(key),
      referencedRows(row).map((r) => excelRowOf.get(r.key) as number)
    )
  }

  const pushRow = (row: BudgetReportRow, depth: number) => {
    const excelRow = excelRowOf.get(row.key) as number
    aoa.push([
      { v: `${"    ".repeat(depth)}${row.name}`, s: cellStyle(row.rowType, { alignment: { horizontal: "left" } }) },
      ...leaves.map(({ leaf }) => {
        const f = cellFormula(row, leaf.key, excelRow)
        return {
          // Keep the computed value as cache so viewers that don't recalculate still show numbers
          v: row[leaf.key] ?? 0,
          t: "n",
          ...(f ? { f } : {}),
          s: cellStyle(row.rowType, {
            numFmt: leaf.kind === "pct" ? PCT_FMT : AMOUNT_FMT,
            alignment: { horizontal: "right" },
          }),
        }
      }),
    ])
  }

  policyEntries.forEach(({ row, depth }) => pushRow(row, depth))
  aoa.push([])
  report.totals.forEach((row) => pushRow(row, 0))

  const ws = XLSX.utils.aoa_to_sheet(aoa)
  ws["!merges"] = merges
  ws["!cols"] = [{ wch: 70 }, ...leaves.map(({ leaf, group }) => ({ wch: leaf.kind === "pct" ? 12 : group.leaves.length === 1 ? 24 : 18 }))]
  ws["!rows"] = [{ hpt: 26 }, {}, {}, {}, { hpt: 48 }, { hpt: 20 }, { hpt: 18 }]

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "Report_BM_Total")
  const fileTownship = (filters.township || "Township").replace(/\s+/g, "_")
  XLSX.writeFile(wb, `BaoCaoNganSach_${fileTownship}_${dayjs().format("YYYYMMDD_HHmmss")}.xlsx`)
}
