import {
  CloseCircleOutlined,
  CloseOutlined,
  SaveOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { Button, Modal, Table } from "antd"
import React, { useEffect, useState } from "react"
import { useGetApiServicesAppCommissionGetAgentsByRole } from "src/api/commission/commission"
import "./style.less"

type Props = {
  visible: boolean
  onClose: () => void
  onSave: (selectedItems: any[]) => void
  preSelectedItems?: any[]
}

const AddFloorModal: React.FC<Props> = ({
  visible,
  onClose,
  onSave,
  preSelectedItems = [],
}) => {
  const { data, isLoading } = useGetApiServicesAppCommissionGetAgentsByRole({
    query: {
      select: (data) => {
        return (
          data?.result?.map((agent, index) => ({
            Ma: agent.id?.toString() || index.toString(),
            MaSAP: agent.maSAP,
            Ten: agent.name,
          })) || []
        )
      },
    },
  })

  const columns = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      width: 70,
      align: "center" as const,
    },
    {
      title: L("COMPANY_NAME"),
      dataIndex: "Ten",
      key: "Ten",
      width: 400,
    },
  ]

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [selectedRows, setSelectedRows] = useState<any[]>([])
  const [filteredData, setFilteredData] = useState(data || [])

  useEffect(() => {
    if (visible) {
      setFilteredData(data || [])

      // Pre-select items that are already in the list
      const preSelectedIds = preSelectedItems.map((item) => item.Ma)
      const preSelectedRows = (data || []).filter((item) =>
        preSelectedIds.includes(item.Ma)
      )

      setSelectedRowKeys(preSelectedIds)
      setSelectedRows(preSelectedRows)
    }
  }, [visible, data, preSelectedItems])

  const handleSearch = (filters: any) => {
    const keyword = filters?.keyword?.toLowerCase() || ""

    if (!keyword) {
      setFilteredData(data || [])
      return
    }

    const filtered = data?.filter((item) => {
      return Object.values(item).some((value) =>
        String(value).toLowerCase().includes(keyword)
      )
    })

    setFilteredData(filtered || [])
  }

  const handleSave = () => {
    onSave(selectedRows)
    handleClose()
  }

  const handleClose = () => {
    setSelectedRowKeys([])
    setSelectedRows([])
    onClose()
  }

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys: React.Key[], selectedRowsData: any[]) => {
      setSelectedRowKeys(selectedKeys)
      
      // Get all data items that match the selected keys
      const allSelectedItems = (data || []).filter((item) =>
        selectedKeys.includes(item.Ma)
      )
      
      setSelectedRows(allSelectedItems)
    },
  }

  return (
    <Modal
      style={{ top: 10 }}
      width={900}
      closable={false}
      open={visible}
      className="modal-custom"
      title={
        <div className="modal-title flex justify-content-between">
          {L("FLOOR_APPLICATION_LIST")}
          <CloseOutlined onClick={handleClose} />
        </div>
      }
      footer={
        <div className="flex justify-content-end gap-1 pb-2 pr-3">
          <Button
            icon={<CloseCircleOutlined />}
            type="default"
            onClick={handleClose}
            className="mr-1 button-secondary"
          >
            {L("CLOSE")}
          </Button>
          <Button
            type="default"
            onClick={handleSave}
            icon={<SaveOutlined />}
            className="mr-1 button-primary"
            disabled={selectedRowKeys.length === 0}
          >
            {L("SAVE")}
          </Button>
        </div>
      }
    >
      <DataTable
        handleSearch={handleSearch}
        searchPlaceholder={"SEARCH_BY_FLOOR_NAME"}
      >
        <div style={{ paddingLeft: "10px", fontSize: "13px", color: "#666" }}>
          {L("SELECTED")}: {selectedRowKeys.length} / {filteredData.length}
        </div>
        <Table
          rowSelection={rowSelection}
          columns={columns}
          dataSource={filteredData.map((item, index) => ({
            ...item,
            index: index + 1,
          }))}
          pagination={false}
          loading={isLoading}
          size="small"
          rowKey="Ma"
          bordered
          scroll={{ x: "max-content", y: 250 }}
        />
      </DataTable>
    </Modal>
  )
}

export default AddFloorModal
