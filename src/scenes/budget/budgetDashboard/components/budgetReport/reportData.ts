// Budget report (Report_BM_Total) data model, mapped from BudgetReport/GetTotalReport.
// Percentages are fractions (0.05 = 5%), amounts are in the API's currencyUnit.

export type ReportRowType =
  | "policy"
  | "source"
  | "item"
  | "grandTotal"
  | "sourceTotal"

export interface BudgetReportRow {
  key: string
  name: string
  rowType: ReportRowType
  approvedTopUp?: number // 1A
  budgetPct?: number // 2A
  budgetAmount?: number // 2B
  spaPct?: number // 2C
  spaAmount?: number // 2D
  depositPct?: number // 2E
  depositAmount?: number // 2F
  stockPct?: number // 2M (API: column2G)
  stockAmount?: number // 2N (API: column2H)
  totalUsage?: number // 2I = 2D + 2F + 2N
  saving?: number // 2J = 2B - 2I
  sourceCode?: string
  children?: BudgetReportRow[]
}

export interface BudgetReport {
  currencyUnit?: string
  policies: BudgetReportRow[]
  totals: BudgetReportRow[]
}

export const EMPTY_BUDGET_REPORT: BudgetReport = { policies: [], totals: [] }

// ==================== API DTO (BudgetTotalReportDto) ====================

interface BudgetReportMetricDto {
  column1A?: number
  column2A?: number
  column2B?: number
  column2C?: number | null
  column2D?: number | null
  column2E?: number | null
  column2F?: number | null
  column2G?: number | null
  column2H?: number | null
  column2I?: number | null
  column2J?: number | null
}

interface BudgetReportItemNodeDto extends BudgetReportMetricDto {
  id: string
  itemName?: string | null
  itemType?: string | null
}

interface BudgetReportSourceNodeDto extends BudgetReportMetricDto {
  budgetTypeCode?: string | null
  displayName?: string | null
  sortOrder?: number
  items?: BudgetReportItemNodeDto[] | null
}

interface BudgetReportPhaseNodeDto extends BudgetReportMetricDto {
  phaseId: string
  phaseName?: string | null
  phaseBudget?: number
  targetTurnover?: number
  sources?: BudgetReportSourceNodeDto[] | null
}

interface BudgetReportSourceSummaryDto extends BudgetReportMetricDto {
  budgetTypeCode?: string | null
  displayName?: string | null
}

export interface BudgetTotalReportDto {
  townshipId: number
  townshipName?: string | null
  currencyUnit?: string | null
  phases?: BudgetReportPhaseNodeDto[] | null
  totalSalePolicies?: BudgetReportMetricDto | null
  sourceSummaries?: BudgetReportSourceSummaryDto[] | null
}

// ==================== MAPPING ====================

const num = (val?: number | null) => (val == null ? undefined : val)
// API returns percentages in percent units (0.3211 = 0.3211%)
// toPrecision(15) only drops binary float noise (0.0051 / 100 = 0.000051000000000000006)
const pct = (val?: number | null) =>
  val == null ? undefined : parseFloat((val / 100).toPrecision(15))

const mapMetrics = (dto?: BudgetReportMetricDto | null) => ({
  approvedTopUp: num(dto?.column1A),
  budgetPct: pct(dto?.column2A),
  budgetAmount: num(dto?.column2B),
  spaPct: pct(dto?.column2C),
  spaAmount: num(dto?.column2D),
  depositPct: pct(dto?.column2E),
  depositAmount: num(dto?.column2F),
  stockPct: pct(dto?.column2G),
  stockAmount: num(dto?.column2H),
  totalUsage: num(dto?.column2I),
  saving: num(dto?.column2J),
})

// Template labels sources as "Source: Top-up"
const sourceName = (displayName?: string | null) => {
  const name = displayName ?? ""
  return /^source\b/i.test(name) ? name : `Source: ${name}`
}

export const mapTotalReport = (
  dto?: BudgetTotalReportDto | null
): BudgetReport => {
  if (!dto) return EMPTY_BUDGET_REPORT

  const policies: BudgetReportRow[] = (dto.phases ?? []).map(
    (phase, phaseIndex) => {
      const phaseKey = `phase-${phase.phaseId}`
      const sources = [...(phase.sources ?? [])].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
      )
      return {
        key: phaseKey,
        name: `${phaseIndex + 1}. ${phase.phaseName ?? ""}`,
        rowType: "policy",
        ...mapMetrics(phase),
        children: sources.map((source, sourceIndex) => {
          const sourceKey = `${phaseKey}-${
            source.budgetTypeCode ?? sourceIndex
          }`
          const items = source.items ?? []
          return {
            key: sourceKey,
            name: sourceName(source.displayName),
            rowType: "source" as ReportRowType,
            sourceCode: source.budgetTypeCode ?? undefined,
            ...mapMetrics(source),
            children: items.length
              ? items.map((item) => ({
                  key: `${sourceKey}-${item.id}`,
                  name: item.itemName ?? "",
                  rowType: "item" as ReportRowType,
                  ...mapMetrics(item),
                }))
              : undefined,
          }
        }),
      }
    }
  )

  const totals: BudgetReportRow[] = [
    {
      key: "total-sale-policies",
      name: "TOTAL SALE POLICIES (II)",
      rowType: "grandTotal",
      ...mapMetrics(dto.totalSalePolicies),
    },
    ...(dto.sourceSummaries ?? []).map((summary, i) => ({
      key: `total-source-${summary.budgetTypeCode ?? i}`,
      name: summary.displayName ?? `Total ${summary.budgetTypeCode ?? ""}`,
      rowType: "sourceTotal" as ReportRowType,
      sourceCode: summary.budgetTypeCode ?? undefined,
      ...mapMetrics(summary),
    })),
  ]

  return {
    currencyUnit: dto.currencyUnit ?? undefined,
    policies,
    totals: policies.length ? totals : [],
  }
}
