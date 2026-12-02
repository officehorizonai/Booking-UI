import React, { useEffect, useState } from "react"
import { Button, Card, Empty, Select, Spin, Table, Tooltip } from "antd"
import type { ColumnsType } from "antd/es/table"
import { DownloadOutlined, InfoCircleOutlined, ReloadOutlined } from "@ant-design/icons"
import { inject, observer } from "mobx-react"
import { isGranted, L } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import { filterOptions, formatNumber } from "@lib/helper"
import Stores from "@stores/storeIdentifier"
import BudgetStore from "@stores/budget/budgetStore"
import budgetService from "@services/budget/budgetService"
import { ReactComponent as BudgetIcon } from "@assets/icons/Budget.svg"

import { BudgetReport, BudgetReportRow, EMPTY_BUDGET_REPORT, mapTotalReport } from "../components/budgetReport/reportData"
import {
  REPORT_COLUMN_GROUPS,
  ReportColumnGroup,
  ReportLeafColumn,
  leafTitle,
  reportUnitLabel,
} from "../components/budgetReport/reportColumns"
import { exportBudgetReport } from "../components/budgetReport/exportBudgetReport"

type IProps = {
  budgetStore: BudgetStore
}

export const formatReportAmount = (val?: number) => (val ? formatNumber(Math.round(val)) : "-")
// Show the percentage exactly as returned by the API (at least 2 decimals, no rounding)
const pctFormatter = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 10, useGrouping: false })
export const formatReportPct = (val?: number) => (val ? `${pctFormatter.format(val * 100)}%` : "-")

const collectExpandableKeys = (rows: BudgetReportRow[]): React.Key[] =>
  rows.flatMap((r) => (r.children?.length ? [r.key, ...collectExpandableKeys(r.children)] : []))

const BudgetReportTab = inject(
  Stores.BudgetStore
)(
  observer((props: IProps) => {
    const { budgetStore } = props
    const [townshipId, setTownshipId] = useState<number | undefined>(undefined)
    const [projectId, setProjectId] = useState<number | undefined>(undefined)
    const [phaseId, setPhaseId] = useState<string | undefined>(undefined)
    const [projects, setProjects] = useState<any[]>([])
    const [phases, setPhases] = useState<any[]>([])
    const [report, setReport] = useState<BudgetReport>(EMPTY_BUDGET_REPORT)
    const [expandedKeys, setExpandedKeys] = useState<readonly React.Key[]>([])
    const [loading, setLoading] = useState(false)
    const [exporting, setExporting] = useState(false)

    // Automatically select the first township when the list is loaded
    useEffect(() => {
      if (budgetStore.listTownship?.length && townshipId === undefined) {
        setTownshipId(budgetStore.listTownship[0].id)
      }
    }, [budgetStore.listTownship, townshipId])

    // Load projects + phases of the selected township
    useEffect(() => {
      setProjects([])
      setPhases([])
      if (!townshipId) return
      budgetService
        .getProjectByTownship({ townshipId })
        .then((res) => setProjects(res || []))
        .catch(console.error)
      budgetService
        .getPhases({ townshipId, maxResultCount: 1000 })
        .then((res) => setPhases(res?.items || []))
        .catch(console.error)
    }, [townshipId])

    // Report is only requested once a township is selected
    useEffect(() => {
      if (townshipId) {
        fetchReport()
      } else {
        setReport(EMPTY_BUDGET_REPORT)
      }
    }, [townshipId, projectId, phaseId])

    const fetchReport = async () => {
      if (!townshipId) return
      setLoading(true)
      try {
        const res = await budgetService.getTotalReport({ townshipId, projectId, phaseId })
        const mapped = mapTotalReport(res)
        setReport(mapped)
        setExpandedKeys(collectExpandableKeys(mapped.policies))
      } catch (error) {
        console.error("Failed to load budget report", error)
        setReport(EMPTY_BUDGET_REPORT)
      } finally {
        setLoading(false)
      }
    }

    // Project and phase are independent filters, only a new township resets both
    const handleTownshipChange = (val: number) => {
      setTownshipId(val)
      setProjectId(undefined)
      setPhaseId(undefined)
    }

    const filterLabels = () => ({
      township: (budgetStore.listTownship ?? []).find((t: any) => t.id === townshipId)?.name ?? "",
      project: projects.find((p) => p.id === projectId)?.name ?? L("BUDGET_REPORT_ALL_PROJECTS"),
      phase: phases.find((p) => p.id === phaseId)?.phaseName ?? L("BUDGET_REPORT_ALL_PHASES"),
    })

    const handleExport = () => {
      setExporting(true)
      try {
        exportBudgetReport({ report, filters: filterLabels() })
      } finally {
        setExporting(false)
      }
    }

    // ==================== TABLE ====================

    const renderCell = (leaf: ReportLeafColumn, row: BudgetReportRow) => {
      const val = row[leaf.key]
      if (leaf.kind === "pct") return formatReportPct(val)
      if (leaf.key === "saving" && val) {
        return <span className={val < 0 ? "report-value-over" : "report-value-saving"}>{formatReportAmount(val)}</span>
      }
      return formatReportAmount(val)
    }

    const groupTitle = (group: ReportColumnGroup) => (
      <span className="report-col-group">
        {L(group.titleKey)}
        <Tooltip title={L(group.tipKey)}>
          <InfoCircleOutlined className="report-col-tip" />
        </Tooltip>
      </span>
    )

    const leafColumn = (group: ReportColumnGroup, leaf: ReportLeafColumn) => ({
      title: (
        <div className="report-col-title">
          {group.leaves.length === 1 ? groupTitle(group) : <span>{leafTitle(group, leaf)}</span>}
          <span className="report-col-code">{leaf.code}</span>
        </div>
      ),
      key: leaf.key,
      dataIndex: leaf.key,
      align: "right" as const,
      width: leaf.kind === "pct" ? 96 : group.leaves.length === 1 ? 170 : 140,
      render: (_: any, row: BudgetReportRow) => renderCell(leaf, row),
    })

    const columns: ColumnsType<BudgetReportRow> = [
      {
        title: L("BUDGET_REPORT_COL_ITEM"),
        dataIndex: "name",
        key: "name",
        fixed: "left",
        width: 380,
        render: (name: string, row) => <span className={`report-name report-name-${row.rowType}`}>{name}</span>,
      },
      ...REPORT_COLUMN_GROUPS.map((group) =>
        group.leaves.length === 1
          ? leafColumn(group, group.leaves[0])
          : { title: groupTitle(group), key: group.titleKey, children: group.leaves.map((l) => leafColumn(group, l)) }
      ),
    ]

    const leafColumns = REPORT_COLUMN_GROUPS.flatMap((g) => g.leaves)

    const renderSummary = () =>
      report.totals.length ? (
        <Table.Summary>
          {report.totals.map((row) => (
            <Table.Summary.Row key={row.key} className={`report-row-${row.rowType}`}>
              <Table.Summary.Cell index={0}>
                <span className={`report-name report-name-${row.rowType}`}>{row.name}</span>
              </Table.Summary.Cell>
              {leafColumns.map((leaf, i) => (
                <Table.Summary.Cell key={leaf.key} index={i + 1} align="right">
                  {renderCell(leaf, row)}
                </Table.Summary.Cell>
              ))}
            </Table.Summary.Row>
          ))}
        </Table.Summary>
      ) : null

    return (
      <div className="budget-report-tab">
        {/* Filter Bar */}
        <Card className="phase-township-selector budget-report-filter">
          <div className="phase-township-selector-content">
            <div className="budget-report-filter-fields">
              <span className="township-label">
                <BudgetIcon /> {L("BUDGET_TOWNSHIP")}:
              </span>
              <Select
                showSearch
                placeholder={L("BUDGET_SELECT_TOWNSHIP")}
                filterOption={filterOptions}
                value={townshipId}
                onChange={handleTownshipChange}
                style={{ width: 220 }}
                options={(budgetStore.listTownship ?? []).map((t: any) => ({ label: t.name, value: t.id }))}
              />
              <span className="township-label">{L("BUDGET_REPORT_PROJECT")}:</span>
              <Select
                showSearch
                allowClear
                placeholder={L("BUDGET_REPORT_ALL_PROJECTS")}
                filterOption={filterOptions}
                value={projectId}
                onChange={setProjectId}
                disabled={!townshipId}
                style={{ width: 220 }}
                options={projects.map((p) => ({ label: p.name, value: p.id }))}
              />
              <span className="township-label">{L("BUDGET_REPORT_PHASE")}:</span>
              <Select
                showSearch
                allowClear
                placeholder={L("BUDGET_REPORT_ALL_PHASES")}
                filterOption={filterOptions}
                value={phaseId}
                onChange={setPhaseId}
                disabled={!townshipId}
                style={{ width: 240 }}
                options={phases.map((p) => ({ label: p.phaseName, value: p.id }))}
              />
            </div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <Button
                className="btn-budget-green"
                icon={<ReloadOutlined />}
                onClick={fetchReport}
                disabled={!townshipId || loading}
                loading={loading}
              >
                {L("BUDGET_DASHBOARD_BTN_REFRESH")}
              </Button>
              {isGranted(appPermissions.budgetReport.export) && (
                <Button
                  className="btn-budget-primary"
                  icon={<DownloadOutlined />}
                  onClick={handleExport}
                  disabled={!townshipId || loading || !report.policies.length}
                  loading={exporting}
                >
                  {L("BUDGET_REPORT_EXPORT_EXCEL")}
                </Button>
              )}
            </div>
          </div>
        </Card>

        {!townshipId ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#888" }}>
            {L("BUDGET_DASHBOARD_SELECT_TOWNSHIP_PROMPT")}
          </div>
        ) : (
          <Spin spinning={loading}>
            <Card className="budget-report-card">
              <div className="budget-report-card-header">
                <div>
                  <div className="budget-report-card-title">{L("BUDGET_REPORT_TITLE")}</div>
                  <div className="budget-report-card-subtitle">
                    {[filterLabels().township, filterLabels().project, filterLabels().phase].join(" · ")}
                  </div>
                </div>
                <span className="budget-report-unit">{reportUnitLabel(report.currencyUnit)}</span>
              </div>
              <Table<BudgetReportRow>
                className="budget-report-table"
                size="small"
                bordered
                rowKey="key"
                columns={columns}
                dataSource={report.policies}
                pagination={false}
                scroll={{ x: "max-content" }}
                expandable={{
                  expandedRowKeys: expandedKeys,
                  onExpandedRowsChange: setExpandedKeys,
                  indentSize: 18,
                }}
                rowClassName={(row) => `report-row-${row.rowType}`}
                summary={renderSummary}
                locale={{ emptyText: <Empty description={L("BUDGET_REPORT_EMPTY")} /> }}
              />
            </Card>
          </Spin>
        )}
      </div>
    )
  })
)

export default BudgetReportTab
