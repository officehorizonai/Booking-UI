import {
  DeleteOutlined,
  EyeOutlined,
  FileExcelOutlined,
  PlusCircleOutlined,
  PrinterOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, isGranted } from "@lib/abpUtility"
import AppConsts, { appPermissions } from "@lib/appconst"
import { StatusTag, formatNumber, renderDate } from "@lib/helper"
import { OptionModel } from "@models/global"
import {
  getStatusRequestColor,
  getStatusRequestTextColor,
} from "@scenes/commisionPolicyManagement/commissionPolicy/utils/statusOption"
import { Button, Space, Table } from "antd"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import {
  postApiServicesAppCommissionRequestExportConfirmation2Excel,
  postApiServicesAppCommissionRequestPrintConfirmation2Pdf,
  postApiServicesAppCommissionRequestReviewConfirmation2Pdf,
  postApiServicesAppCommissionRequestSaveContractsForEdit,
  useDeleteApiServicesAppCommissionRequestDeleteDetails,
} from "src/api/commission-request/commission-request"
import { useGetApiServicesAppCommissionGetAgentsByRole } from "src/api/commission/commission"
import {
  SDJCRMApplicationCommissionCommissionRequestDto,
  SDJCRMApplicationCommissionCommissionRequestExportDto,
  SDJCRMApplicationCommissionRequestFindContractResponseDto,
} from "src/api/model"
import { useGetApiServicesAppCommissionRequestGetAllContracts } from "../../../../../api/commission-request/commission-request"
import AddContractModal from "../shared/addContractModal"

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

type Props = {
  data: SDJCRMApplicationCommissionCommissionRequestDto
  onChange?: (rows: any[]) => void
  isEdit?: boolean
  actionSelectedActions?: (selectedRowKeys: React.Key[]) => React.ReactNode
  selectable?: boolean
}

const RequestDetailContractList: React.FC<Props> = ({
  data,
  onChange,
  isEdit = false,
  actionSelectedActions,
  selectable = true,
}) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [selectedAgentId, _] = useState<number | undefined>(undefined)
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([])

  const [requestAgentId, setRequestAgentId] = useState<number | undefined>()
  const [isAddContractModalVisible, setIsAddContractModalVisible] =
    useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isPrinting, setIsPrinting] = useState(false)

  const { data: agentsData, isLoading: isLoadingAgents } =
    useGetApiServicesAppCommissionGetAgentsByRole({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.name,
              code: item.maSAP,
            })) as OptionModel[],
          }
        },
      },
    })

  const {
    data: contractsData,
    isLoading: isLoadingContracts,
    refetch,
  } = useGetApiServicesAppCommissionRequestGetAllContracts(
    { requestId: data?.id },
    { query: { enabled: !!data?.id } }
  )

  const { mutateAsync: deleteFn } =
    useDeleteApiServicesAppCommissionRequestDeleteDetails()

  useEffect(() => {
    if (agentsData?.result && data?.agentCodeSAP) {
      const agent = agentsData.result.find(
        (agent) => agent.code === data.agentCodeSAP
      )
      if (agent) {
        setRequestAgentId(agent.value as number)
      }
    }
  }, [agentsData, data])

  const tableData = useMemo(() => {
    // Filter contracts by selected agent if filter is active
    const filteredContracts = selectedAgentId
      ? (contractsData?.result || []).filter(
          (contract) => contract.agentId === selectedAgentId
        )
      : contractsData?.result || []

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
  }, [contractsData, agentsData, selectedAgentId])

  useEffect(() => {
    // Auto-expand all group rows when data changes
    const groupKeys = tableData
      .filter((item) => item.isGroup)
      .map((item) => item.key)
    setExpandedRowKeys(groupKeys)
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
        setIsDeleting(true)
        try {
          await deleteFn({
            params: {
              RequestId: data?.id,
              DetailIds: selectedRowKeys as number[],
            },
          })
          refetch()
        } finally {
          setIsDeleting(false)
        }
      },
    })
  }

  const handleAddContractCancel = () => {
    setIsAddContractModalVisible(false)
  }

  const handleAddContractOk = async (
    selectedContracts: SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  ) => {
    await postApiServicesAppCommissionRequestSaveContractsForEdit({
      agentId: requestAgentId || 0,
      commissionId: data?.commissionId || 0,
      contractIds: selectedContracts.map((c) => c.contractID || 0),
      requestId: data.id,
    })

    await refetch()
    setIsAddContractModalVisible(false)
  }

  const dataRequestForExport = useCallback(
    (
      type: "pdf" | "excel" | "print"
    ): SDJCRMApplicationCommissionCommissionRequestExportDto => {
      const selectedContracts = (contractsData?.result || [])
        .filter((contract) => contract.id)
        .map((contract) => ({
          ...contract,
          rate: contract.rate ?? undefined,
        }))

      return {
        requestId: data?.id,
        contracts: selectedContracts as any,
        agentId: requestAgentId,
        agentName: data?.agentName,
        commissionName: data?.commissionName,
        projectId: data?.projectId,
        rateVAT: data?.rateVAT,
        tuNgay: data?.tuNgay,
        denNgay: data?.denNgay,
        isPrint: type === "print",
        isView: type === "pdf" || type === "excel",
        loaiHoaHong: data?.loaiHoaHong,
        soThongBao: data?.soThongBao,
        staffName: null,
        tenLoaiNgay: data?.tenLoaiNgay,
      }
    },
    [data, requestAgentId, contractsData]
  )

  const handlePreview = async () => {
    setIsPreviewing(true)
    try {
      const exportResult =
        await postApiServicesAppCommissionRequestReviewConfirmation2Pdf(
          dataRequestForExport("pdf")
        )

      if (exportResult?.result?.fileUrl) {
        window.open(exportResult.result.fileUrl, "_blank")
      }
    } finally {
      setIsPreviewing(false)
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const exportResult =
        await postApiServicesAppCommissionRequestExportConfirmation2Excel(
          dataRequestForExport("excel")
        )

      const excelUrl = exportResult?.result?.fileUrl

      if (excelUrl) {
        const link = document.createElement("a")
        link.href = excelUrl
        link.download = `danh-sach-hop-dong-${data?.name}.xlsx`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } finally {
      setIsExporting(false)
    }
  }

  const handlePrintSelected = async () => {
    setIsPrinting(true)
    try {
      const exportResult =
        await postApiServicesAppCommissionRequestPrintConfirmation2Pdf(
          dataRequestForExport("print")
        )

      if (exportResult?.result?.fileUrl) {
        const link = document.createElement("a")
        link.href = exportResult.result.fileUrl
        link.download = `xac-nhan-thanh-toan-${data?.name}.pdf`
        link.target = "_blank"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } finally {
      setIsPrinting(false)
    }
  }

  const handleAddContract = () => {
    setIsAddContractModalVisible(true)
  }

  const tableColumns = [
    {
      title: L("PRODUCT_CODE"),
      dataIndex: "productCode",
      key: "productCode",
      render: (_text: any, row: any) => {
        if (row?.isGroup) {
          var agentName =
            agentsData?.result?.find(
              (agent) => agent.value === (Number(row.agentId) || 0)
            )?.label ?? ""
          return {
            children: <strong>{agentName}</strong>,
            props: { colSpan: 15 },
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
      title: L("COMMISSION_STATUS"),
      dataIndex: "status",
      key: "status",
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return (
          <StatusTag
            color={getStatusRequestColor(row.statusID)}
            backgroundColor={getStatusRequestTextColor(row.statusID)}
            value={row.status || "-"}
          />
        )
      },
    },
    {
      title: L("PAYMENT_STAGE"),
      dataIndex: "stagePayment",
      key: "stagePayment",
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
      align: align.right,
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return "-"
        return _text ? `${_text}%` : "-"
      },
    },
    {
      title: L("COMMISSION_CONTRACT_ROSE"),
      dataIndex: "totalPromotion",
      key: "totalPromotion",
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
      render: (_text: any, row: any) => {
        if (row?.isGroup) return { props: { colSpan: 0 } }
        if (row?.isTotal) return { props: { colSpan: 0 } }
        return (
          agentsData?.result?.find(
            (agent) => agent.value === (Number(row.agentId) || 0)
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
      dataIndex: "saleProcess",
      key: "saleProcess",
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

  const actions = actionSelectedActions ? (
    actionSelectedActions(selectedRowKeys)
  ) : (
    <Space size="small" wrap>
      {isGranted(appPermissions.commissionRequest.contract.delete) && (
        <Button
          style={{ backgroundColor: "#EF4444", borderColor: "#EF4444" }}
          type="primary"
          icon={<DeleteOutlined />}
          onClick={deleteContractDetails}
          disabled={selectedRowKeys.length === 0}
          loading={isDeleting}
        >
          {L("DELETE_CONTRACT")}
        </Button>
      )}
      {isGranted(appPermissions.commissionRequest.preview) && (
        <Button
          style={{ backgroundColor: "#F97316", borderColor: "#F97316" }}
          type="primary"
          icon={<EyeOutlined />}
          onClick={handlePreview}
          loading={isPreviewing}
        >
          {L("PREVIEW")}
        </Button>
      )}
      {isGranted(appPermissions.commissionRequest.detailExport) && (
        <Button
          style={{ backgroundColor: "#22C55E", borderColor: "#22C55E" }}
          type="primary"
          icon={<FileExcelOutlined />}
          onClick={handleExport}
          loading={isExporting}
        >
          {L("EXPORT")}
        </Button>
      )}
      {isGranted(appPermissions.commissionRequest.print) && (
        <Button
          style={{ backgroundColor: "#961212", borderColor: "#961212" }}
          type="primary"
          icon={<PrinterOutlined />}
          onClick={handlePrintSelected}
          loading={isPrinting}
        >
          {L("PRINT_SELECTED_FLOORS")}
        </Button>
      )}
      {isGranted(appPermissions.commissionRequest.contract.create) && (
        <Button
          style={{ backgroundColor: "#961212", borderColor: "#961212" }}
          type="primary"
          icon={<PlusCircleOutlined />}
          onClick={handleAddContract}
        >
          {L("ADD_CONTRACT")}
        </Button>
      )}
    </Space>
  )

  return (
    <>
      <DataTable
        multiActionComponent={
          <div className="flex items-center justify-between w-full gap-4">
            <h4 className="font-bold mb-1 mt-1 text-primary">
              {L("REQUEST_CONTRACT_LIST")}
            </h4>
          </div>
        }
        filterBeforeSearchComponent={<>{actions}</>}
      >
        <Table
          columns={tableColumns}
          dataSource={tableData}
          pagination={false}
          size="small"
          rowKey="id"
          loading={isLoadingAgents || isLoadingContracts}
          rowSelection={selectable ? rowSelection : undefined}
          bordered
          expandable={{
            expandedRowKeys,
            onExpandedRowsChange: (keys) => setExpandedRowKeys([...keys]),
            indentSize: 0,
            expandIcon: () => null,
          }}
          scroll={{ x: "max-content" }}
        />
      </DataTable>

      {isAddContractModalVisible && (
        <AddContractModal
          isEdit={isEdit}
          visible={isAddContractModalVisible}
          onCancel={handleAddContractCancel}
          onOk={handleAddContractOk}
          agentId={requestAgentId || 0}
          commissionId={data.commissionId || 0}
        />
      )}
    </>
  )
}

export default RequestDetailContractList
