import { CloseCircleOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { formatNumber, renderDate, StatusTag } from "@lib/helper"
import { OptionModel } from "@models/global"
import {
  getStatusRequestColor,
  getStatusRequestTextColor,
} from "@scenes/commisionPolicyManagement/commissionPolicy/utils/statusOption"
import { Button, Space, Table, Tooltip } from "antd"
import _ from "lodash"
import React, { useMemo, useState } from "react"
import {
  postApiServicesAppCommissionRequestLoadContractsForAdd,
  postApiServicesAppCommissionRequestSaveContractsForEdit,
} from "src/api/commission-request/commission-request"
import { useGetApiServicesAppCommissionGetAgentsByRole } from "src/api/commission/commission"
import {
  SDJCRMApplicationCommissionCommissionContractResponseDto,
  SDJCRMApplicationCommissionRequestFindContractResponseDto,
} from "src/api/model"
import AddContractModal from "../shared/addContractModal"

type Props = {
  requestId?: number
  contractData: SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  setContractData: React.Dispatch<
    React.SetStateAction<
      SDJCRMApplicationCommissionRequestFindContractResponseDto[]
    >
  >
  agentId?: number
  commissionId?: number
}

const TEST_AGENT_ID = 2127
const TEST_COMMISSION_ID = 1027

const CreateRequestModalContractList: React.FC<Props> = ({
  requestId,
  contractData,
  setContractData,
  agentId,
  commissionId,
}) => {
  const [isAddContractModalVisible, setIsAddContractModalVisible] =
    useState(false)

  const handleAddContract = () => {
    setIsAddContractModalVisible(true)
  }

  const saveContractsForEdit = async (
    selectedContracts: SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  ) =>
    await postApiServicesAppCommissionRequestSaveContractsForEdit({
      agentId: agentId || 0,
      commissionId: commissionId || 0,
      contractIds: _.uniq(selectedContracts.map((c) => c.contractID || 0)),
      requestId,
    })

  const loadContractsForAdd = async (
    selectedContracts: SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  ) => {
    const concatContractIds = contractData
      .map((c) => c.contractID || 0)
      .concat(selectedContracts.map((c) => c.contractID || 0))
    const uniqueContractIds = _.uniq(concatContractIds)

    return await postApiServicesAppCommissionRequestLoadContractsForAdd({
      agentId: agentId || 0,
      commissionId: commissionId || 0,
      contractIds: _.uniq(uniqueContractIds),
      requestId: 0,
    })
  }

  const handleAddContractOk = async (
    selectedContracts: SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  ) => {
    const contractsResponse = requestId
      ? await saveContractsForEdit(selectedContracts)
      : await loadContractsForAdd(selectedContracts)

    setContractData(
      _.unionBy(
        [
          ...contractData,
          ...(contractsResponse?.result || []).map((contract) => ({
            ...contract,
            agentId: agentId || TEST_AGENT_ID,
          })),
        ],
        "contractID"
      )
    )
    setIsAddContractModalVisible(false)
  }

  const handleAddContractCancel = () => {
    setIsAddContractModalVisible(false)
  }

  const handleRemoveContract = (contractIds: number[]) => {
    const updatedContracts = contractData.filter(
      (contract) => !contractIds.includes(contract.contractID || 0)
    )
    setContractData(updatedContracts)
  }

  const actionButtons = (selectData) => {
    return (
      <Space size="middle">
        <Tooltip
          title={
            !agentId || !commissionId
              ? L("SELECT_POLICY_AND_AGENT_FIRST")
              : undefined
          }
        >
          <Button
            type="primary"
            danger
            icon={<span style={{ marginRight: 4 }}>+</span>}
            onClick={handleAddContract}
            disabled={!agentId || !commissionId}
          >
            {L("ADD_CONTRACT")}
          </Button>
        </Tooltip>
        {selectData.length > 0 && (
          <Button
            icon={<CloseCircleOutlined />}
            type="primary"
            onClick={() => {
              handleRemoveContract(selectData)
            }}
          >
            {L("BTN_CANCEL_CONTRACT_COMMISSION")}
          </Button>
        )}
      </Space>
    )
  }

  return (
    <div>
      <ListContract
        data={contractData}
        actionSelectedActions={actionButtons}
        rowKey="contractID"
        shouldGrouped={false}
        agentId={agentId || TEST_AGENT_ID}
      />
      {isAddContractModalVisible && (
        <AddContractModal
          isEdit={!!requestId}
          visible={isAddContractModalVisible}
          onCancel={handleAddContractCancel}
          onOk={handleAddContractOk}
          agentId={agentId || TEST_AGENT_ID}
          commissionId={commissionId || TEST_COMMISSION_ID}
        />
      )}
    </div>
  )
}

const buildTreeData = (rows: any[] = [], agentList: OptionModel[] = []) => {
  if (!Array.isArray(rows) || rows.length === 0) {
    return []
  }

  const groups = new Map<string, any>()
  rows.forEach((r, index) => {
    const agentId = String(r?.agentId ?? "")
    const agentName =
      agentList.find((agent) => agent.value === (Number(agentId) || 0))
        ?.label ?? ""
    const key = `agent-${agentId || "NA"}`
    if (!groups.has(agentId)) {
      groups.set(agentId, {
        id: key,
        key,
        agentName: agentName,
        agentId,
        isGroup: true,
        children: [],
      })
    }

    const childRow = {
      ...r,
      id: r.id || `contract-${agentId}-${index}`,
      key: r.id || `contract-${agentId}-${index}`,
    }
    groups.get(agentId).children.push(childRow)
  })

  return Array.from(groups.values())
}
const { align } = AppConsts
type ListContractProps = {
  data: SDJCRMApplicationCommissionCommissionContractResponseDto[]
  onChange?: (data: any[]) => void
  actionSelectedActions?: (data: any[]) => React.ReactNode
  selectable?: boolean
  rowKey?: string
  agentId?: number
  shouldGrouped?: boolean
}

const ListContract: React.FC<ListContractProps> = ({
  data,
  onChange,
  actionSelectedActions,
  selectable = true,
  rowKey = "id",
  agentId,
  shouldGrouped = true,
}) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])

  const { data: agentsData } = useGetApiServicesAppCommissionGetAgentsByRole({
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

  const tableData = useMemo(() => {
    const filteredContracts = agentId
      ? (data || []).filter((contract) => (contract as any).agentId === agentId)
      : data || []

    const treeData = buildTreeData(filteredContracts, agentsData?.result || [])

    const totals = {
      id: "total-row",
      key: "total-row",
      isTotal: true,
      amount: 0,
      totalPromotion: 0,
      totalPaidPrevious: 0,
      amountPayment: 0,
    }

    treeData.forEach((group) => {
      group.children?.forEach((child: any) => {
        totals.amount += Number(child.amount) || 0
        totals.totalPromotion += Number(child.totalPromotion) || 0
        totals.totalPaidPrevious += Number(child.totalPaidPrevious) || 0
        totals.amountPayment += Number(child.amountPayment) || 0
      })
    })

    return [...treeData, totals]
  }, [data, agentId, agentsData])

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[], rows: any[]) => {
      setSelectedRowKeys(keys)
      onChange?.(rows)
    },
    // Không cho chọn dòng group (parent)
    getCheckboxProps: (record: any) => ({
      disabled: !!record?.isGroup || !!record?.isTotal,
    }),
  }
  const deleteContractDetails = () => {
    modalConfirm({
      title: L("CONFIRM_CANCEL_CONTRACT_COMMISSION"),
      onOk: () => {
        // Handle the confirmation logic here
      },
    })
  }

  const tableColumns = [
    {
      title: L("PRODUCT_CODE"),
      dataIndex: "productCode",
      key: "productCode",
      width: 150,
      render: (_text: any, row: any) => {
        if (row?.isGroup) {
          var agentName =
            agentsData?.result?.find(
              (agent) => agent.value === (Number(row.agentId) || 0)
            )?.label ?? ""
          return {
            children: <strong>{agentName}</strong>,
            props: { colSpan: tableColumns.length },
          }
        }
        if (row?.isTotal) {
          return {
            children: <strong>Tổng</strong>,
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
      width: 160,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
      },
    },
    {
      title: L("COMMISSION_CONTRACT_CODE"),
      dataIndex: "contractCode",
      key: "contractCode2",
      width: 246,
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
      width: 119,
      align: align.center,
      render: (val: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return renderDate(val) || "-"
      },
    },
    {
      title: L("COMMISSION_STATUS"),
      dataIndex: "statusID",
      key: "statusID",
      width: 159,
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
      title: L("PAYMENT_STAGE"),
      dataIndex: "stagePayment",
      key: "stagePayment",
      width: 88,
      align: align.center,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
      },
    },
    {
      title: L("CONTRACT_EFFECT_DATE"),
      dataIndex: "dateRevenue",
      key: "dateRevenue",
      width: 166,
      align: align.center,
      render: (val: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return renderDate(val) || "-"
      },
    },
    {
      title: L("TOTAL_CONTRACT_VALUE"),
      dataIndex: "amount",
      key: "amount",
      width: 166,
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return <strong>{formatNumber(_text) || 0}</strong>
        return formatNumber(_text) || "-"
      },
    },
    {
      title: L("CUSTOMER_PAYMENT_RATE"),
      dataIndex: "ratePaid",
      key: "ratePaid",
      width: 159,
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return "-"
        return _text ? `${_text}%` : "-"
      },
    },
    {
      title: L("COMMISSION_RATE"),
      dataIndex: "rate",
      key: "rate",
      width: 88,
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return "-"
        return _text ? `${_text}%` : "-"
      },
    },
    {
      title: L("COMMISSION_CONTRACT_ROSE"), // "Hoa hồng"
      dataIndex: "totalPromotion",
      key: "totalPromotion",
      width: 159,
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) {
          return {
            children: <strong>{formatNumber(row.totalPromotion)}</strong>,
            props: { colSpan: 1 },
          }
        }
        if (row?.isTotal) return <strong>{formatNumber(_text) || 0}</strong>
        return formatNumber(_text) || 0
      },
    },
    {
      title: L("PREVIOUS_PAYMENT"),
      dataIndex: "totalPaidPrevious",
      key: "totalPaidPrevious",
      width: 159,
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) {
          return {
            children: <strong>{formatNumber(row.totalPaidPrevious)}</strong>,
            props: { colSpan: 1 },
          }
        }
        if (row?.isTotal) return <strong>{formatNumber(_text) || 0}</strong>
        return formatNumber(_text) || 0
      },
    },
    {
      title: L("CURRENT_PAYMENT"),
      dataIndex: "amountPayment",
      key: "amountPayment",
      width: 159,
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) {
          return {
            children: <strong>{formatNumber(row.amountPayment)}</strong>,
            props: { colSpan: 1 },
          }
        }
        if (row?.isTotal) return <strong>{formatNumber(_text) || 0}</strong>
        return formatNumber(_text) || 0
      },
    },
    {
      title: L("SALES_STAFF"),
      dataIndex: "lS_SaleName",
      key: "lS_SaleName",
      width: 180,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
      },
    },
    {
      title: L("COMMISSION_FLOOR"),
      dataIndex: "lS_AgentName",
      key: "lS_AgentName",
      width: 350,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return row?.lS_AgentName ?? "-"
      },
    },
    {
      title: L("PROCESS_DATE"),
      dataIndex: "dateProcess",
      key: "dateProcess",
      width: 146,
      align: align.center,
      render: (val: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return renderDate(val) || "-"
      },
    },
    {
      title: L("STAFF_PROCESS"),
      dataIndex: "saleProcess",
      key: "saleProcess",
      width: 160,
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
      width: 336,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return _text || "-"
      },
    },
  ]

  const actions = actionSelectedActions ? (
    actionSelectedActions(selectedRowKeys)
  ) : selectedRowKeys.length > 0 ? (
    <Button
      icon={<CloseCircleOutlined />}
      type="primary"
      onClick={deleteContractDetails}
    >
      {L("BTN_CANCEL_CONTRACT_COMMISSION")}
    </Button>
  ) : null

  return (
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
        expandable={{ defaultExpandAllRows: true }}
        scroll={{ x: "max-content" }}
      />
    </DataTable>
  )
}

export default CreateRequestModalContractList
