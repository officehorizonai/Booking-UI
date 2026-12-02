import {
  DownOutlined,
  PlusCircleFilled,
  RightOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import FilterSearch from "@components/Filter/FilterSearch"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, isGranted } from "@lib/abpUtility"
import AppConsts, { appPermissions } from "@lib/appconst"
import { StatusTag, formatNumber, renderDate } from "@lib/helper"
import { OptionModel } from "@models/global"
import CreateRequestModal from "@scenes/commisionPolicyManagement/requestList/components/create/createRequestModal"
import { Button, Col, Row, Space, Table } from "antd"
import type { Key, TableRowSelection } from "antd/es/table/interface"
import React, { useMemo, useState } from "react"
import {
  useDeleteApiServicesAppCommissionDeleteContractSchedules,
  useGetApiServicesAppCommissionGetAgentsByRole,
} from "src/api/commission/commission"
import {
  SDJCRMApplicationCommissionCommissionResponseDto,
  SDJCRMApplicationCommissionContractScheduleDto,
} from "src/api/model"
import {
  getStatusRequestColor,
  getStatusRequestTextColor,
} from "../utils/statusOption"

// Build tree data grouped by agent name: each group is a collapsible section with its own total row
const buildTreeData = (
  rows: SDJCRMApplicationCommissionContractScheduleDto[] = []
) => {
  const groups = new Map<string, any>()
  rows.forEach((r, index) => {
    const agentName = String(r?.agent ?? "")
    const agentId = r?.agentID
    const key = `agent-${agentId || "NA"}`
    if (!groups.has(agentName)) {
      groups.set(agentName, {
        id: key,
        key,
        agent: agentName,
        agentId,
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
      rose: 0,
      amountPaidPrevious: 0,
      amountPayment: 0,
    }

    group.children.forEach((child: any) => {
      groupTotal.amount += Number(child.amount) || 0
      groupTotal.rose += Number(child.rose) || 0
      groupTotal.amountPaidPrevious += Number(child.amountPaidPrevious) || 0
      groupTotal.amountPayment += Number(child.amountPayment) || 0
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
    //filter theo productCode
    if (
      filters.productCode &&
      !item.productCode
        ?.toLowerCase()
        .includes(filters.productCode.toLowerCase())
    ) {
      return false
    }

    //filter theo customerName
    if (
      filters.customerName &&
      !item.customerName
        ?.toLowerCase()
        .includes(filters.customerName.toLowerCase())
    ) {
      return false
    }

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
      filters.agent &&
      !item.agent?.toLowerCase().includes(filters.agent.toLowerCase())
    ) {
      return false
    }

    return true
  })
}

const { align } = AppConsts
type Props = {
  initPolicy?: SDJCRMApplicationCommissionCommissionResponseDto
  data: SDJCRMApplicationCommissionContractScheduleDto[]
  onChange?: (data: any[]) => void
  onHandleRefresh?: () => void
}

const ContractSchedules: React.FC<Props> = ({
  initPolicy,
  data,
  onChange,
  onHandleRefresh,
}) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([])
  const [selectedRows, setSelectedRows] = useState<any[]>([])
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])
  const [isCreateRequestModalVisible, setIsCreateRequestModalVisible] =
    useState(false)
  const [initAgentId, setInitAgentId] = useState<number | undefined>(undefined)

  const [filters, setFilter] = useState({
    productCode: undefined,
    customerName: undefined,
    contractCode: undefined,
    agent: undefined,
  })

  const { data: agentsData, isLoading: isLoadingAgents } =
    useGetApiServicesAppCommissionGetAgentsByRole({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.name,
            })) as OptionModel[],
          }
        },
      },
    })

  const { mutateAsync } =
    useDeleteApiServicesAppCommissionDeleteContractSchedules()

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

  const selectContractIds = useMemo(() => {
    return selectedRows?.map((row) => row.contractID)
  }, [selectedRows])

  // Get the selected group key from the first selected row
  const selectedGroupKey = useMemo(() => {
    if (selectedRows.length === 0) return null
    // Find the parent group of the first selected row
    for (const group of tableData) {
      if (group.isGroup && group.children) {
        const hasSelectedChild = group.children.some((child: any) =>
          selectedRowKeys.includes(child.key)
        )
        if (hasSelectedChild) {
          return group.key
        }
      }
    }
    return null
  }, [selectedRows, selectedRowKeys, tableData])

  const rowSelection: TableRowSelection<any> = {
    selectedRowKeys: selectedRowKeys,
    onChange: (keys: Key[], rows: any[]) => {
      setSelectedRowKeys(keys)
      setSelectedRows(rows)
      onChange?.(rows)
    },
    // Disable "select all" checkbox
    hideSelectAll: true,
    // Disable rows from other groups and total/group rows
    getCheckboxProps: (record: any) => {
      // Disable group header and total rows
      if (record?.isGroup || record?.isTotal) {
        return { disabled: true }
      }

      // Disable if status is not 2
      if (record?.statusId !== 2) {
        return { disabled: true }
      }

      // If no rows selected yet, allow selection
      if (!selectedGroupKey) {
        return { disabled: false }
      }

      // Find which group this record belongs to
      let recordGroupKey = null
      for (const group of tableData) {
        if (group.isGroup && group.children) {
          const isInGroup = group.children.some(
            (child: any) => child.key === record.key
          )
          if (isInGroup) {
            recordGroupKey = group.key
            break
          }
        }
      }

      // Disable if record is not in the same group as selected rows
      return { disabled: recordGroupKey !== selectedGroupKey }
    },
  }

  const deleteContractDetails = () => {
    modalConfirm({
      title: L("CONFIRM_DELETE_CONTRACT_SCHEDULES"),
      onOk: async () => {
        await mutateAsync({
          params: {
            input: selectedRowKeys.filter(
              (key) => typeof key === "number"
            ) as number[],
          },
        })
        onHandleRefresh?.()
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

  const handleCreateRequest = () => {
    setIsCreateRequestModalVisible(true)
    if (selectedRows && selectedRows.length > 0) {
      setInitAgentId(selectedRows[0]?.agentID)
    }
  }

  const handleFilterChange = (filters: any) => {
    setFilter((prev) => ({ ...prev, ...filters }))
  }

  const tableColumns = [
    {
      title: L("CONTRACT_SCHEDULE_PRODUCT_CODE"),
      dataIndex: "productCode",
      key: "productCode",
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
                  {/* Exclude total row */}
                  {row.agent} ({row.children?.length - 1} đợt)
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
      title: L("COMMISSION_CUSTOMER"),
      dataIndex: "customerName",
      key: "customerName",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
      },
    },
    {
      title: L("COMMISSION_CONTRACT_CODE"),
      dataIndex: "contractCode",
      key: "contractCode",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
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
        return renderDate(val) || "-"
      },
    },

    {
      title: L("CONTRACT_SCHEDULE_STATUS"),
      dataIndex: "status",
      key: "status",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return (
          <StatusTag
            color={getStatusRequestColor(row.statusId)}
            backgroundColor={getStatusRequestTextColor(row.statusId)}
            value={row.status || "-"}
          />
        )
      },
    },
    {
      title: L("CONTRACT_SCHEDULE_PHASE"),
      dataIndex: "stagePayment",
      key: "stagePayment",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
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
        return renderDate(val) || "-"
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
        return formatNumber(_text) || 0
      },
    },

    {
      title: L("COMMISSION_RATE_PAYMENT"),
      dataIndex: "ratePayment",
      key: "ratePayment",
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return "-"
        return formatNumber(_text) + "%"
      },
    },
    {
      title: L("COMMISSION_RATE"),
      dataIndex: "rate",
      key: "rate",
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return "-"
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
        return formatNumber(_text) || 0
      },
    },
    {
      title: L("COMMISSION_CONTRACT_PAID_PREVIOUS"),
      dataIndex: "amountPaidPrevious",
      key: "amountPaidPrevious",
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return <strong>{formatNumber(_text) || 0}</strong>
        return formatNumber(_text) || 0
      },
    },
    {
      title: L("COMMISSION_CONTRACT_AMOUNT_PAYMENT"),
      dataIndex: "amountPayment",
      key: "amountPayment",
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return <strong>{formatNumber(_text) || 0}</strong>
        return formatNumber(_text) || 0
      },
    },
    {
      title: L("CONTRACT_STAFF"),
      dataIndex: "staffAgentID",
      key: "staffAgentID",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
      },
    },
    {
      title: L("TRADING_FLOOR"),
      dataIndex: "agent",
      key: "agent",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return (
          agentsData?.result?.find(
            (agent) => agent.value === (Number(row.agentID) || 0)
          )?.label ?? "-"
        )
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
        return renderDate(val) || "-"
      },
    },
    {
      title: L("STAFF_PROCESS"),
      dataIndex: "staffProcessID",
      key: "staffProcessID",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
      },
    },
    {
      title: L("COMMISSION_DESCRIPTION"),
      dataIndex: "description",
      key: "description",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
      },
    },
  ]

  return (
    <>
      <Row gutter={[4, 4]}>
        <Col span={5}>
          <FilterSearch
            placeholder={L("CONTRACT_SCHEDULE_PRODUCT_CODE")}
            onChange={(e) =>
              handleFilterChange({ productCode: e.target?.value })
            }
          />
        </Col>
        <Col span={5}>
          <FilterSearch
            placeholder={L("COMMISSION_CUSTOMER")}
            onChange={(e) =>
              handleFilterChange({ customerName: e.target?.value })
            }
          />
        </Col>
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
            placeholder={L("TRADING_FLOOR")}
            onChange={(e) => handleFilterChange({ agent: e.target?.value })}
          />
        </Col>
      </Row>

      <DataTable
        multiActionComponent={
          <h4 className="font-bold mb-1 mt-1 text-primary">
            {L("COMMISSION_CONTRACT_SCHEDULES")}
          </h4>
        }
        actionComponent={
          <Space size="middle">
            {selectedRowKeys &&
              selectedRowKeys.length > 0 &&
              tableData?.length > 0 &&
              isGranted(appPermissions.commission.schedule.delete) && (
                <Button
                  type="primary"
                  onClick={deleteContractDetails}
                  style={{
                    backgroundColor: "#EF4444",
                    borderColor: "#EF4444",
                    borderRadius: "4px",
                  }}
                >
                  {L("DELETE_PAYMENT_SCHEDULE")}
                </Button>
              )}
            {isGranted(appPermissions.commissionRequest.create) && (
              <Button
                type="primary"
                danger
                icon={<PlusCircleFilled />}
                onClick={handleCreateRequest}
                style={{
                  borderRadius: "4px",
                }}
              >
                {L("CREATE_REQUEST")}
              </Button>
            )}
          </Space>
        }
      >
        <Table
          columns={tableColumns}
          dataSource={tableData}
          pagination={false}
          size="small"
          rowKey={(record) => record?.key || record?.scheduleId || record?.id}
          rowSelection={rowSelection}
          loading={isLoadingAgents}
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
      {isCreateRequestModalVisible && (
        <CreateRequestModal
          initPolicy={initPolicy}
          visible={isCreateRequestModalVisible}
          onCancel={() => setIsCreateRequestModalVisible(false)}
          onOk={() => {
            setIsCreateRequestModalVisible(false)
            onHandleRefresh?.()
          }}
          initAgentId={initAgentId}
          initContractIds={selectContractIds}
        />
      )}
    </>
  )
}

export default ContractSchedules
