import {
  CloseCircleOutlined,
  CloseOutlined,
  SaveOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { Button, Modal, Table } from "antd"
import React, { useEffect, useState } from "react"
import { useGetApiServicesAppCommissionGetBlocks } from "src/api/commission/commission"
import "./style.less"

type Props = {
  maDA: number | undefined
  visible: boolean
  onClose: () => void
  onSave: (selectedItems: any[]) => void
  preSelectedItems?: any[]
}

const AddTowerModal: React.FC<Props> = ({
  maDA,
  visible,
  onClose,
  onSave,
  preSelectedItems = [],
}) => {
  const { data, isLoading } = useGetApiServicesAppCommissionGetBlocks(
    {
      projectId: maDA,
    },
    {
      query: {
        enabled: !!maDA,
        select: (data) => {
          return (
            data?.result?.map((block, index) => ({
              Ma: block.id,
              MaSAP: block.maSAP,
              Ten: block.name,
            })) || []
          )
        },
      },
    }
  )

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [selectedRows, setSelectedRows] = useState<any[]>([])
  const [filteredData, setFilteredData] = useState<any[]>([])

  useEffect(() => {
    if (visible && data) {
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

  // Column definitions
  const columns = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      width: 70,
      align: "center" as const,
      render: (text, record, index) => index + 1,
    },
    {
      title: L("TOWER_LIST_CODE"),
      dataIndex: "Ma",
      key: "Ma",
      width: 150,
    },
    {
      title: L("SAP_CODE"),
      dataIndex: "MaSAP",
      key: "MaSAP",
      width: 200,
    },
    {
      title: L("TOWER_LIST_DISPLAY_NAME"),
      dataIndex: "Ten",
      key: "Ten",
      width: 300,
    },
  ]

  // Handle search
  const handleSearch = (filters: any) => {
    const keyword = filters?.keyword?.toLowerCase() || ""
    const sourceData = data || []

    if (!keyword) {
      setFilteredData(sourceData)
      return
    }

    const filtered = sourceData.filter((item) =>
      Object.values(item).some((value) =>
        String(value).toLowerCase().includes(keyword)
      )
    )
    setFilteredData(filtered)
  }

  // Row selection config
  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys: React.Key[], selectedRecords: any[]) => {
      setSelectedRowKeys(selectedKeys)
      
      // Get all data items that match the selected keys
      const allSelectedItems = (data || []).filter((item) =>
        item.Ma !== undefined && selectedKeys.includes(item.Ma)
      )
      
      setSelectedRows(allSelectedItems)
    },
  }

  // Handle close modal
  const handleClose = () => {
    setSelectedRowKeys([])
    setSelectedRows([])
    onClose()
  }

  // Handle save
  const handleSave = () => {
    onSave(selectedRows)
    handleClose()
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
          {L("FLOOR_DISTRIBUTION_LIST")}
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
        searchPlaceholder="SEARCH_BY_TOWER"
      >
        <div style={{ paddingLeft: "10px", fontSize: "13px", color: "#666" }}>
          {L("SELECTED")}: {selectedRowKeys.length} / {filteredData.length}
        </div>
        <Table
          rowSelection={rowSelection}
          columns={columns}
          dataSource={filteredData}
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

export default AddTowerModal
