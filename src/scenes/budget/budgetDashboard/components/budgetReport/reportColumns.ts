import { L } from "@lib/abpUtility"
import { BudgetReportRow } from "./reportData"

export type ReportValueKey = Exclude<keyof BudgetReportRow, "key" | "name" | "rowType" | "sourceCode" | "children">

export interface ReportLeafColumn {
  key: ReportValueKey
  code: string
  kind: "pct" | "amount"
}

export interface ReportColumnGroup {
  titleKey: string
  tipKey: string
  leaves: ReportLeafColumn[]
}

// Same column order/codes as the Report_BM_Total Excel template
export const REPORT_COLUMN_GROUPS: ReportColumnGroup[] = [
  {
    titleKey: "BUDGET_REPORT_COL_APPROVED_TOPUP",
    tipKey: "BUDGET_REPORT_COL_APPROVED_TOPUP_TIP",
    leaves: [{ key: "approvedTopUp", code: "1A", kind: "amount" }],
  },
  {
    titleKey: "BUDGET_REPORT_COL_POLICY_BUDGET",
    tipKey: "BUDGET_REPORT_COL_POLICY_BUDGET_TIP",
    leaves: [
      { key: "budgetPct", code: "2A", kind: "pct" },
      { key: "budgetAmount", code: "2B", kind: "amount" },
    ],
  },
  {
    titleKey: "BUDGET_REPORT_COL_SPA",
    tipKey: "BUDGET_REPORT_COL_SPA_TIP",
    leaves: [
      { key: "spaPct", code: "2C", kind: "pct" },
      { key: "spaAmount", code: "2D", kind: "amount" },
    ],
  },
  {
    titleKey: "BUDGET_REPORT_COL_DEPOSIT",
    tipKey: "BUDGET_REPORT_COL_DEPOSIT_TIP",
    leaves: [
      { key: "depositPct", code: "2E", kind: "pct" },
      { key: "depositAmount", code: "2F", kind: "amount" },
    ],
  },
  {
    titleKey: "BUDGET_REPORT_COL_STOCK",
    tipKey: "BUDGET_REPORT_COL_STOCK_TIP",
    leaves: [
      { key: "stockPct", code: "2M", kind: "pct" },
      { key: "stockAmount", code: "2N", kind: "amount" },
    ],
  },
  {
    titleKey: "BUDGET_REPORT_COL_TOTAL_USAGE",
    tipKey: "BUDGET_REPORT_COL_TOTAL_USAGE_TIP",
    leaves: [{ key: "totalUsage", code: "2I = 2D + 2F + 2N", kind: "amount" }],
  },
  {
    titleKey: "BUDGET_REPORT_COL_SAVING",
    tipKey: "BUDGET_REPORT_COL_SAVING_TIP",
    leaves: [{ key: "saving", code: "2J = 2B - 2I", kind: "amount" }],
  },
]

export const leafTitle = (group: ReportColumnGroup, leaf: ReportLeafColumn) => {
  if (group.leaves.length === 1) return L(group.titleKey)
  return leaf.kind === "pct" ? "%" : L("BUDGET_REPORT_COL_AMOUNT")
}

// Unit returned by the API, falling back to the template's default (million VND)
export const reportUnitLabel = (currencyUnit?: string) =>
  currencyUnit ? `${L("BUDGET_REPORT_UNIT_LABEL")}: ${currencyUnit}` : L("BUDGET_REPORT_UNIT")
