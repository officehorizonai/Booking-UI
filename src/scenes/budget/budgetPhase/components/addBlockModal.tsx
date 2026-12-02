import {
  CloseCircleOutlined,
  CloseOutlined,
  SaveOutlined,
  SearchOutlined,
} from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { Button, Card, Input, Modal, Table } from "antd"
import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import budgetService from "@services/budget/budgetService"
import "./style.less"

type Props = {
  visible: boolean
  onClose: () => void
  onSave: (selectedItems: any[]) => void
  preSelectedItems?: any[]
  projectId?: number
  projectIds?: number[]
}

export interface BudgetBlockDto {
  id: number
  name: string
  codeSAP: string
  projectId: number
  description: string
}

const AddBudgetBlockModal = inject(Stores.AppDataStore)(
  observer(({
    visible,
    onClose,
    onSave,
    preSelectedItems = [],
    projectId,
    projectIds,
  }: Props) => {
    const [data, setData] = useState<BudgetBlockDto[]>([])
    const [isLoading, setIsLoading] = useState(false)

    // Filter states
    const [keyword, setKeyword] = useState("")

    // Support both a single project (Sales/Promotion) and multiple projects (Technical)
    const projectIdsParam =
      projectIds && projectIds.length ? projectIds : projectId
    const projectIdsKey =
      projectIds && projectIds.length
        ? [...projectIds].sort((a, b) => a - b).join(",")
        : String(projectId ?? "")

    useEffect(() => {
      const fetchBlocks = async () => {
        setIsLoading(true)
        try {
          console.log(projectIdsParam, projectIds, projectId)
          const res = await budgetService.getBlockByProject({ projectIds: projectIdsParam })
          setData(res)
        } catch (error) {
          console.error(error)
          setData([])
        } finally {
          setIsLoading(false)
        }
      }

      if (visible) {
        fetchBlocks()
      } else if (!visible) {
        setData([])
      }
    }, [visible, projectIdsKey])

    // Load project list for the select dropdown
    useEffect(() => {
      if (!visible) {
        setKeyword("")
      }
    }, [visible, projectIdsKey])

    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
    const [selectedRows, setSelectedRows] = useState<any[]>([])
    const [filteredData, setFilteredData] = useState<any[]>([])

    // Initialize selections
    useEffect(() => {
      if (visible && data.length > 0) {
        const preSelectedIds = preSelectedItems.map((item) => item.id)
        const preSelectedRows = data.filter((item) =>
          preSelectedIds.includes(item.id)
        )

        setSelectedRowKeys(preSelectedIds)
        setSelectedRows(preSelectedRows)
      } else if (visible && data.length === 0 && !isLoading) {
        setSelectedRowKeys([])
        setSelectedRows([])
      }
    }, [visible, data, preSelectedItems, isLoading])

    // Filter and search logic
    useEffect(() => {
      let filtered = data
      if (keyword) {
        filtered = filtered.filter((item) =>
          Object.values(item).some((value) =>
            String(value).toLowerCase().includes(keyword)
          )
        )
      }

      setFilteredData(filtered)
    }, [data, keyword])

    // Column definitions
    const columns = [
      {
        title: L("TABLE_INDEX"),
        dataIndex: "index",
        key: "index",
        width: 70,
        align: "center" as const,
        render: (text: any, record: any, index: number) => index + 1,
      },
      {
        title: L("TOWER_LIST_CODE"),
        dataIndex: "id",
        key: "id",
        width: 150,
      },
      {
        title: L("SAP_CODE"),
        dataIndex: "codeSAP",
        key: "codeSAP",
        width: 200,
      },
      {
        title: L("TOWER_LIST_DISPLAY_NAME"),
        dataIndex: "description",
        key: "name",
        width: 300,
      },
    ]

    // Row selection config
    const rowSelection = {
      columnWidth: 44,
      selectedRowKeys,
      onChange: (selectedKeys: React.Key[], selectedRecords: any[]) => {
        // Keep keys that belong to rows currently hidden by filter
        const filteredIds = new Set(filteredData.map((item) => item.id))
        const keysOutsideFilter = selectedRowKeys.filter((key) => !filteredIds.has(key))

        // Merge hidden-row keys with newly selected keys from current view
        const mergedKeys = Array.from(new Set([...keysOutsideFilter, ...selectedKeys]))

        setSelectedRowKeys(mergedKeys)

        const allSelectedItems = (data || []).filter((item) =>
          item.id !== undefined && mergedKeys.includes(item.id)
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
        maskClosable={false}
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
            >
              {L("SAVE")}
            </Button>
          </div>
        }
      >
        <Card>
          <div className="mb-2" style={{ display: "flex", gap: "12px" }}>

            <Input
              prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
              placeholder={L("SEARCH_BY_TOWER")}
              onChange={(e) => setKeyword(e.target.value)}
              allowClear
              style={{ flex: 1 }}
              value={keyword}
            />
          </div>
          <div style={{ padding: "0 8px 10px 8px", display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#666" }}>
            <span>{L("SELECTED")}: {selectedRowKeys?.length} / {data?.length}</span>
            {filteredData.length !== data?.length && <span>{L("DATA_FILTERED_COUNT")}: {filteredData.length} </span>}
          </div>
          <Table
            rowSelection={rowSelection}
            columns={columns}
            dataSource={filteredData}
            pagination={false}
            loading={isLoading}
            size="small"
            rowKey="id"
            scroll={{ x: "max-content", y: 450 }}
            bordered
          />
        </Card>
      </Modal>
    )
  })
)

export default AddBudgetBlockModal
