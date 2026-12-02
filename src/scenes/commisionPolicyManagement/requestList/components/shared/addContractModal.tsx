import { CloseOutlined, SaveOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { Button, Input, Modal, Table } from "antd"
import type { ColumnsType } from "antd/es/table"
import React, { useEffect, useState } from "react"
import { usePostApiServicesAppCommissionRequestFindContracts } from "src/api/commission-request/commission-request"
import { SDJCRMApplicationCommissionRequestFindContractResponseDto } from "src/api/model"

type Props = {
  isEdit?: boolean
  commissionId?: number
  agentId?: number
  visible: boolean
  onCancel: () => void
  onOk: (
    selectedContracts: SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  ) => void
}

const AddContractModal: React.FC<Props> = ({
  isEdit = false,
  visible,
  onCancel,
  onOk,
  commissionId = 1027,
  agentId = 2107,
}) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [selectedContractIds, setSelectedContractIds] = useState<React.Key[]>(
    []
  )
  const [searchText, setSearchText] = useState("")
  const [contractData, setContractData] = useState<
    SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  >([])
  const [filteredData, setFilteredData] = useState<
    SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  >([])

  const { mutateAsync: findContracts, isPending } =
    usePostApiServicesAppCommissionRequestFindContracts()

  // Fetch contracts when modal opens or when commissionId/agentId changes
  useEffect(() => {
    if (visible && commissionId !== undefined && agentId !== undefined) {
      findContracts({
        data: {
          commissionId: commissionId,
          agentId: agentId,
        },
      })
        .then((response) => {
          if (response?.result) {
            const activeContracts = response.result.filter((_) => _.isActive)
            setContractData(activeContracts)
            setFilteredData(activeContracts)
          }
        })
        .catch((error) => {
          console.error("Error fetching contracts:", error)
        })
    }
  }, [visible, commissionId, agentId, findContracts])

  // Filter data based on search text
  useEffect(() => {
    if (!searchText) {
      setFilteredData(contractData)
    } else {
      const filtered = contractData.filter((item) =>
        item.contractCode?.toLowerCase().includes(searchText.toLowerCase())
      )
      setFilteredData(filtered)
    }
  }, [searchText, contractData])

  const handleOk = () => {
    const selectedContracts = contractData.filter((item) =>
      selectedContractIds.includes(item.contractID || 0)
    )
    onOk(selectedContracts)
    handleCancel()
  }

  const handleCancel = () => {
    setSelectedRowKeys([])
    setSearchText("")
    onCancel()
  }

  const onSelectChange = (
    newSelectedRowKeys: React.Key[],
    rows: SDJCRMApplicationCommissionRequestFindContractResponseDto[]
  ) => {
    setSelectedRowKeys(newSelectedRowKeys)
    setSelectedContractIds(rows.map((row) => row.contractID || 0))
  }

  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  }

  const columns: ColumnsType<SDJCRMApplicationCommissionRequestFindContractResponseDto> =
    [
      {
        title: L("TABLE_INDEX"),
        key: "stt",
        width: 80,
        align: "center" as const,
        render: (_: any, __: any, index: number) => index + 1,
      },
      {
        title: L("CONTRACT_CODE"),
        dataIndex: "contractCode",
        key: "contractCode",
        width: 122,
        render: (text) => text || "-",
      },
      {
        title: L("PRODUCT_CODE"),
        dataIndex: "productCode",
        key: "productCode",
        width: 122,
        render: (text) => text || "-",
      },
      {
        title: L("CUSTOMER"),
        dataIndex: "customerName",
        key: "customerName",
        width: 160,
        render: (text) => text || "-",
      },
      {
        title: L("STATUS"),
        dataIndex: "status",
        key: "status",
        width: 160,
        render: (text) => text || "-",
      },
      {
        title: L("PAYMENT_STAGE"),
        dataIndex: "stagePayment",
        key: "stagePayment",
        width: 120,
        render: (text) => text || "-",
      },
      {
        title: L("TRADING_FLOOR"),
        dataIndex: "lS_AgentName",
        key: "lS_AgentName",
        width: 160,
        render: (text) => text || "-",
      },
      {
        title: L("SALES_STAFF"),
        dataIndex: "lS_SaleName",
        key: "lS_SaleName",
        width: 180,
        render: (text) => text || "-",
      },
    ]

  return (
    <Modal
      title={
        <div
          style={{
            background: "#961212",
            margin: "-20px -24px 0px",
            padding: "16px 32px 16px 32px",
            color: "white",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "18px" }}>{L("CONTRACT_LIST")}</span>
          <CloseOutlined
            onClick={handleCancel}
            style={{ cursor: "pointer", fontSize: "16px" }}
          />
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      width={1298}
      closeIcon={null}
      styles={{
        content: {
          background: "#F1F5F9",
        },
      }}
      footer={
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "16px",
            padding: "0px",
          }}
        >
          <Button
            icon={<CloseOutlined />}
            onClick={handleCancel}
            style={{
              background: "#6F849F",
              color: "white",
              borderRadius: "4px",
              fontWeight: 600,
            }}
          >
            {L("BTN_CLOSE")}
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={handleOk}
            style={{
              background: "#961212",
              borderRadius: "4px",
              fontWeight: 600,
            }}
          >
            {isEdit ? L("BTN_SAVE_AND_CLOSE") : L("BTN_SELECT_AND_CLOSE")}
          </Button>
        </div>
      }
    >
      <div
        style={{
          marginTop: "16px",
          background: "white",
          padding: "24px",
          borderRadius: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        {/* Search Row */}
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "flex" }}>
            <span
              style={{ fontSize: "13.5625px", color: "rgba(0, 0, 0, 0.65)" }}
            >
              {L("SEARCH_BY_CONTRACT_NUMBER")}
            </span>
          </div>
          <Input
            placeholder="-Tất cả-"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: "100%" }}
          />
        </div>

        <div style={{ height: "300px", overflow: "hidden" }}>
          <DataTable>
            <Table
              rowSelection={rowSelection}
              columns={columns}
              dataSource={filteredData}
              pagination={false}
              size="small"
              bordered
              scroll={{ x: "max-content", y: 250 }}
              virtual
              rowKey={(record) => record?.scheduleId || String(Math.random())}
              loading={isPending}
            />
          </DataTable>
        </div>
      </div>
    </Modal>
  )
}

export default AddContractModal
