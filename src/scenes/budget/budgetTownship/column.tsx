import { HistoryOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { BudgetStatusEnum } from "@lib/enum"
import { formatNumber, renderDate } from "@lib/helper"
import { Button, Tooltip } from "antd"
const { align } = AppConsts
export const getBudgetStatusTag = (status: any) => {
  switch (status) {
    case BudgetStatusEnum.Active:
      return <div className="budget-status-tag green">● {L("BUDGET_STATUS_ACTIVE")}</div>
    case BudgetStatusEnum.Expiring:
      return <div className="budget-status-tag orange">● {L("BUDGET_STATUS_EXPIRING")}</div>
    case BudgetStatusEnum.Expired:
      return <div className="budget-status-tag red">● {L("BUDGET_STATUS_EXPIRED")}</div>
    default:
      return <div className="budget-status-tag ">● {status}</div>
  }
}

const columns = (onDetail?: (record: any) => void, onEdit?: (record: any) => void, onHistory?: (record: any) => void) => {
  return [
    {
      title: L("BUDGET_TOWNSHIP"),
      dataIndex: "townshipName",
      key: "townshipName",
      width: 190,
      render: (text: string) => <span className="font-bold">{text ?? "--"}</span>,
    },
    // {
    //   title: L("BUDGET_LOCATION"),
    //   dataIndex: "location",
    //   key: "location",
    //   width: 200,
    // },
    {
      title: L("BUDGET_AMOUNT_VND"),
      dataIndex: "totalBudget",
      key: "totalBudget",
      width: 180,
      align: "right" as const,
      render: (val: number) =>
        <span className="font-bold">
          {val != null ? formatNumber(val) : "--"}
        </span>
    },
    {
      title: L("BUDGET_VALIDITY"),
      dataIndex: "validity",
      key: "validity",
      width: 220,
      render: (_: any, record: any) => {
        const from = record?.effectiveDate ?? ""
        const to = record?.expiryDate ?? ""
        return <div className="ml-2">{from || to ? `${renderDate(from)} – ${renderDate(to)}` : "--"}</div>
      },
    },
    {
      title: L("BUDGET_STATUS"),
      dataIndex: "status",
      key: "status",
      width: 150,
      align: align.center,
      render: (status: string) => getBudgetStatusTag(status),
    },
    {
      title: L("BUDGET_ACTION"),
      key: "action",
      width: 200,
      align: align.center,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <div style={{ display: "flex", gap: "8px", alignItems: "center", justifyContent: "flex-end" }}>
          <Button size="small" className="btn-budget-blue" onClick={() => onDetail?.(record)}>
            {L("BUDGET_DETAIL")}
          </Button>
          {onEdit && <Button size="small" className="btn-budget-orange" onClick={() => onEdit?.(record)}>
            {L("PROMOTIONS_BTN_EDIT")}
          </Button>}
          <Tooltip title={L("BUDGET_HISTORY_TITLE")}>
            <Button
              size="small"
              type="text"
              onClick={() => onHistory?.(record)}
              icon={<HistoryOutlined
                style={{ color: '#FB923C' }} />}
            />
          </Tooltip>
        </div>
      ),
    },
  ]
}

export default columns
