import {
  CloseCircleOutlined,
  DownOutlined,
  RightOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import FilterSearch from "@components/Filter/FilterSearch"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, isGranted } from "@lib/abpUtility"
import AppConsts, { appPermissions } from "@lib/appconst"
import { formatNumber, renderDate } from "@lib/helper"
import { Button, Col, Row, Table } from "antd"
import React, { useMemo, useState } from "react"
import { useDeleteApiServicesAppCommissionDeleteContractDetails } from "src/api/commission/commission"
import { SDJCRMApplicationCommissionCommissionContractResponseDto } from "src/api/model"

// Build tree data grouped by lS_AgentName: each group is a collapsible section with its own total row
const buildTreeData = (rows: any[] = []) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    return []
  }

  const groups = new Map<string, any>()
  rows.forEach((r, index) => {
    const agentName = String(r?.lS_AgentName ?? "")
    const key = `agent-${agentName || "NA"}`
    if (!groups.has(agentName)) {
      groups.set(agentName, {
        id: key,
        key,
        agentName: r?.lS_AgentName,
        agentId: r?.agentId,
        isGroup: true,
        children: [],
      })
    }

    const childRow = {
      ...r,
      id: r.id || `contract-${agentName}-${index}`,
      key: r.id || `contract-${agentName}-${index}`,
    }
    groups.get(agentName).children.push(childRow)
  })

  // Add total row for each group
  const result: any[] = []
  groups.forEach((group) => {
    const groupTotal = {
      id: `total-${group.key}`,
      key: `total-${group.key}`,
      isTotal: true,
      groupKey: group.key,
      amount: 0,
      promotion: 0,
      rose: 0,
    }

    group.children.forEach((child: any) => {
      groupTotal.amount += Number(child.amount) || 0
      groupTotal.promotion += Number(child.promotion) || 0
      groupTotal.rose += Number(child.rose) || 0
    })

    result.push({
      ...group,
      children: [...group.children, groupTotal],
    })
  })

  return result
}

const applyFilters = (rows: any[], filters: any) => {
  if (!Array.isArray(rows)) return []

  return rows.filter((item) => {
    // filter theo contractCode
    if (
      filters.contractCode &&
      !item.contractCode
        ?.toLowerCase()
        .includes(filters.contractCode.toLowerCase())
    ) {
      return false
    }

    // filter theo sàn (agent)
    if (
      filters.lS_AgentName &&
      !item.lS_AgentName
        ?.toLowerCase()
        .includes(filters.lS_AgentName.toLowerCase())
    ) {
      return false
    }

    return true
  })
}

const { align } = AppConsts

type Props = {
  data: SDJCRMApplicationCommissionCommissionContractResponseDto[]
  onChange?: (data: any[]) => void
  onRefresh?: () => void
  actionSelectedActions?: (data: any[]) => React.ReactNode
  selectable?: boolean
  rowKey?: string
  shouldGrouped?: boolean
}

const ListContract: React.FC<Props> = ({
  data,
  onChange,
  onRefresh,
  actionSelectedActions,
  selectable = true,
  rowKey = "id",
  shouldGrouped = true,
}) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
  const [filters, setFilter] = useState({
    contractCode: undefined,
    lS_AgentName: undefined,
  })
  const { mutateAsync: deleteFn } =
    useDeleteApiServicesAppCommissionDeleteContractDetails()

  const tableData = useMemo(() => {
    const filteredData = applyFilters(data, filters)
    return buildTreeData(filteredData)
  }, [data, filters])

  // Initialize expanded keys when data changes
  React.useEffect(() => {
    const allGroupKeys = tableData
      .filter((item) => item.isGroup)
      .map((item) => item.key)
    setExpandedRowKeys(allGroupKeys)
  }, [tableData])

  React.useEffect(() => {
    const keys = tableData.filter((i) => i.isGroup).map((i) => i.key)

    setExpandedRowKeys(keys)
  }, [tableData])

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[], rows: any[]) => {
      setSelectedRowKeys(keys)
      onChange?.(rows)
    },
    getCheckboxProps: (record: any) => ({
      disabled: !!record?.isGroup || !!record?.isTotal,
    }),
  }

  const deleteContractDetails = () => {
    modalConfirm({
      title: L("CONFIRM_CANCEL_CONTRACT_COMMISSION"),
      onOk: async () => {
        await deleteFn({
          params: {
            input: selectedRowKeys as number[],
          },
        })
        onRefresh?.()
      },
    })
  }

  const handleExpand = (expanded: boolean, record: any) => {
    if (record.isGroup) {
      setExpandedRowKeys((prev) =>
        expanded
          ? [...prev, record.key]
          : prev.filter((key) => key !== record.key)
      )
    }
  }

  const handleFilterChange = (filters: any) => {
    setFilter((prev) => ({ ...prev, ...filters }))
  }

  const tableColumns = [
    {
      title: L("COMMISSION_CONTRACT_CODE"),
      dataIndex: "contractCode",
      key: "contractCode",
      render: (_text: any, row: any) => {
        if (row?.isGroup) {
          const isExpanded = expandedRowKeys.includes(row.key)
          const Icon = isExpanded ? DownOutlined : RightOutlined
          return {
            children: (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  cursor: "pointer",
                }}
                onClick={() => handleExpand(!isExpanded, row)}
              >
                <Icon style={{ marginRight: 8 }} />
                <strong>
                  {row.agentName} ({row.children?.length - 1} HĐ)
                </strong>
              </div>
            ),
            props: { colSpan: tableColumns.length },
          }
        }
        if (row?.isTotal) {
          return {
            children: (
              <div style={{ textAlign: "right", paddingRight: 16 }}>
                <strong>Tổng</strong>
              </div>
            ),
            props: { colSpan: 7 },
          }
        }
        return _text || "-"
      },
    },

    {
      title: L("CONTRACT_DEPOSIT_DATE"),
      dataIndex: "dateDeposit",
      key: "dateDeposit",
      align: align.center,
      render: (val: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return renderDate(val)
      },
    },
    {
      title: L("CONTRACT_SIGN_DATE"),
      dataIndex: "dateSign",
      key: "dateSign",
      align: align.center,
      render: (val: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return renderDate(val)
      },
    },
    {
      title: L("CONTRACT_REVENUE_DATE"),
      dataIndex: "dateRevenue",
      key: "dateRevenue",
      align: align.center,
      render: (val: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return renderDate(val)
      },
    },
    {
      title: L("EMPLOYEE"),
      dataIndex: "lS_SaleName",
      key: "lS_SaleName",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text
      },
    },
    {
      title: L("COMMISSION_FLOOR"),
      dataIndex: "lS_AgentName",
      key: "lS_AgentName",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text
      },
    },
    {
      title: L("CONTRACT_EFFECT_DATE"),
      dataIndex: "dateEffect",
      key: "dateEffect",
      align: align.center,
      render: (val: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return renderDate(val)
      },
    },
    {
      title: L("COMMISSION_CONTRACT_AMOUNNT"),
      dataIndex: "amount",
      key: "amount",
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return <strong>{formatNumber(_text) || 0}</strong>
        return formatNumber(_text)
      },
    },
    {
      title: L("COMMISSION_CONTRACT_PROMOTION"),
      dataIndex: "promotion",
      key: "promotion",
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return <strong>{formatNumber(_text) || 0}</strong>
        return formatNumber(_text)
      },
    },
    {
      title: L("COMMISSION_RATE"),
      dataIndex: "rate",
      key: "rate",
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return <strong>-</strong>
        return formatNumber(_text) + "%"
      },
    },
    {
      title: L("COMMISSION_CONTRACT_ROSE"),
      dataIndex: "rose",
      key: "rose",
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return <strong>{formatNumber(_text) || 0}</strong>
        return formatNumber(_text)
      },
    },
    {
      title: L("CUSTOMER_PAYMENT_RATE"),
      dataIndex: "ratePaid",
      key: "ratePaid",
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return formatNumber(_text) + "%"
      },
    },
    {
      title: L("COMMISSION_CUSTOMER"),
      dataIndex: "customerName",
      key: "customerName",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text
      },
    },
    {
      title: L("PROCESS_DATE"),
      dataIndex: "dateProcess",
      key: "dateProcess",
      align: align.center,
      render: (val: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return renderDate(val)
      },
    },
    {
      title: L("STAFF_PROCESS"),
      dataIndex: "staffModify",
      key: "staffModify",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text
      },
    },
    {
      title: L("COMMISSION_DESCRIPTION"),
      dataIndex: "description",
      key: "description",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text
      },
    },
  ]

  const actions = actionSelectedActions ? (
    actionSelectedActions(selectedRowKeys)
  ) : selectedRowKeys.length > 0 &&
    isGranted(appPermissions.commission.contract.delete) ? (
    <Button
      icon={<CloseCircleOutlined />}
      type="primary"
      onClick={deleteContractDetails}
    >
      {L("BTN_CANCEL_CONTRACT_COMMISSION")}
    </Button>
  ) : null

  return (
    <>
      <Row gutter={[4, 4]}>
        <Col span={5}>
          <FilterSearch
            placeholder={L("COMMISSION_CONTRACT_CODE")}
            onChange={(e) =>
              handleFilterChange({ contractCode: e.target?.value })
            }
          />
        </Col>
        <Col span={5}>
          <FilterSearch
            placeholder={L("COMMISSION_FLOOR")}
            onChange={(e) =>
              handleFilterChange({ lS_AgentName: e.target?.value })
            }
          />
        </Col>
      </Row>
      <DataTable
        multiActionComponent={
          <h4 className="font-bold mb-1 mt-1 text-primary">
            {L("COMMISSION_LIST_CONTRACT")}
          </h4>
        }
        filterBeforeSearchComponent={<>{actions}</>}
      >
        <Table
          columns={tableColumns}
          dataSource={tableData}
          pagination={false}
          size="small"
          rowKey={rowKey}
          rowSelection={selectable ? rowSelection : undefined}
          bordered
          expandable={{
            expandedRowKeys,
            onExpand: handleExpand,
            indentSize: 0,
            expandIcon: () => null,
          }}
          rowClassName={(record) => {
            if (record?.isGroup) return "group-header-row"
            if (record?.isTotal) return "total-row"
            return ""
          }}
          scroll={{ x: "max-content" }}
        />
      </DataTable>
      <style>{`
        .group-header-row {
          background-color: #fafafa !important;
          font-weight: 500;
        }
        .group-header-row:hover {
          background-color: #fafafa !important;
        }
        .total-row {
          background-color: #f0f0f0 !important;
          font-weight: bold;
        }
        .total-row:hover {
          background-color: #f0f0f0 !important;
        }
      `}</style>
    </>
  )
}

export default ListContract
