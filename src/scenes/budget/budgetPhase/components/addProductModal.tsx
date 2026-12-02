import {
  CloseCircleOutlined,
  CloseOutlined,
  SaveOutlined,
  SearchOutlined,
} from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { Button, Card, Input, Modal, Select, Table } from "antd"
import React, { useEffect, useState } from "react"
import budgetService from "@services/budget/budgetService"
import "./style.less"
import { BudgetBlockDto } from "./addBlockModal"

type Props = {
  selectedBlocks?: BudgetBlockDto[]
  preSelectedItems?: any[]
  visible: boolean
  onClose: () => void
  onSave: (selectedItems: BudgetProductDto[]) => void
}
export interface BudgetProductDto {
  id: number
  name: string
  codeSAP: string
  blockId: number
  description: string
}

const AddBudgetProductModal: React.FC<Props> = ({
  selectedBlocks,
  preSelectedItems = [],
  visible,
  onClose,
  onSave,
}) => {

  const [productDataFromApi, setProductDataFromApi] = useState<BudgetProductDto[]>([])
  const [isLoadingProductData, setIsLoadingProductData] = useState(false)
  const [selectedBlockId, setSelectedBlockId] = useState<number | undefined>(undefined)
  const [keyword, setKeyword] = useState("")

  useEffect(() => {
    if (!visible) {
      setSelectedBlockId(undefined)
    }
  }, [visible])


  useEffect(() => {
    const fetchProducts = async () => {

      setIsLoadingProductData(true)
      try {
        const blockIds = selectedBlocks?.map((block) => block.id)
        const result: BudgetProductDto[] = await budgetService.getUnitByBlock({
          blockIds: blockIds,
        })

        setProductDataFromApi(result)
      } catch (error) {
        console.error(error)
        setProductDataFromApi([])
      } finally {
        setIsLoadingProductData(false)
      }
    }

    if (visible) {
      fetchProducts()
    } else if (!visible) {
      setProductDataFromApi([])
    }
  }, [visible, selectedBlocks])

  const columns = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      width: 70,
      align: "center" as const,
    },
    {
      title: L("TOWER_ZONE_NAME"),
      dataIndex: "blockName",
      key: "blockName",
      width: 150,
    },
    {
      title: L("SAP_CODE"),
      dataIndex: "codeSAP",
      key: "codeSAP",
      width: 200,
    },
    {
      title: L("PRODUCT_NAME"),
      dataIndex: "name",
      key: "name",
      width: 200,
    },
  ]

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [selectedRows, setSelectedRows] = useState<any[]>([])
  const [filteredData, setFilteredData] = useState<any[]>([])

  // Filter and search logic with blockName mapping
  useEffect(() => {
    let mapped = productDataFromApi.map((product) => {
      const matchingBlock = selectedBlocks?.find((b) => b.id === product.blockId)
      return {
        ...product,
        blockName: matchingBlock ? matchingBlock.name : "",
      }
    })

    if (selectedBlockId !== undefined) {
      mapped = mapped.filter((item) => item.blockId === selectedBlockId)
    }

    if (keyword) {
      const lowerKeyword = keyword.toLowerCase()
      mapped = mapped.filter((item) =>
        Object.values(item).some((value) =>
          String(value).toLowerCase().includes(lowerKeyword)
        )
      )
    }

    setFilteredData(mapped)
  }, [productDataFromApi, selectedBlockId, keyword, selectedBlocks])

  // Auto-select preSelectedItems
  useEffect(() => {
    if (productDataFromApi.length > 0 && preSelectedItems.length > 0) {
      const preSelectedIds = preSelectedItems.map((item) => item.id)
      const matchingItems = productDataFromApi.filter((item) =>
        preSelectedIds.includes(item.id)
      )

      if (matchingItems.length > 0) {
        const matchingKeys = matchingItems.map((item) => item.id)
        setSelectedRowKeys((prevKeys) => {
          const existingKeys = new Set(prevKeys)
          matchingKeys.forEach((key) => existingKeys.add(key))
          return Array.from(existingKeys)
        })
        setSelectedRows((prevRows) => {
          const existingRowsMap = new Map(prevRows.map((row) => [row.id, row]))
          matchingItems.forEach((item) => {
            const matchingBlock = selectedBlocks?.find((b) => b.id === item.blockId)
            const mappedItem = {
              ...item,
              blockName: matchingBlock ? matchingBlock.name : "",
            }
            existingRowsMap.set(item.id, mappedItem)
          })
          return Array.from(existingRowsMap.values())
        })
      }
    }
  }, [productDataFromApi, preSelectedItems, selectedBlocks])

  useEffect(() => {
    if (visible) {
      setFilteredData([])
      setSelectedRowKeys([])
      setSelectedRows([])
    }
  }, [visible])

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
      // Keep keys that belong to rows currently hidden by filter
      const filteredIds = new Set(filteredData.map((item) => item.id))
      const keysOutsideFilter = selectedRowKeys.filter((key) => !filteredIds.has(key))

      // Merge hidden-row keys with newly selected keys from current view
      const mergedKeys = Array.from(new Set([...keysOutsideFilter, ...selectedKeys]))

      setSelectedRowKeys(mergedKeys)

      // Get all data items that match the merged keys
      const allSelectedItems = productDataFromApi
        .filter((item) => mergedKeys.includes(item.id))
        .map((item) => {
          const matchingBlock = selectedBlocks?.find((b) => b.id === item.blockId)
          return {
            ...item,
            blockName: matchingBlock ? matchingBlock.name : "",
          }
        })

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
      maskClosable={false}
      title={
        <div className="modal-title flex justify-content-between">
          {L("PRODUCT_APPLICATION_LIST")}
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
          <Select
            placeholder={L("TOWER_ZONE_NAME")}
            onChange={(val) => setSelectedBlockId(val)}
            allowClear
            options={selectedBlocks}
            fieldNames={{ label: "name", value: "id" }}
            value={selectedBlockId} style={{ flex: 1 }}
          />
          <Input
            prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
            placeholder={L("SEARCH_BY_PRODUCT")}
            onChange={(e) => setKeyword(e.target.value)}
            allowClear
            value={keyword}
            style={{ flex: 1 }}
          />
        </div>

        <div style={{ padding: "0 8px 10px 8px", display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#666" }}>
          <span>{L("SELECTED")}: {selectedRowKeys?.length} / {productDataFromApi?.length}</span>
          {filteredData.length !== productDataFromApi?.length && <span>{L("DATA_FILTERED_COUNT")}: {filteredData.length} </span>}
        </div>

        <Table
          rowSelection={rowSelection}
          columns={columns}
          dataSource={filteredData.map((item, index) => ({
            ...item,
            index: index + 1,
          }))}
          pagination={false}
          size="small"
          rowKey="id"

          scroll={{ x: "max-content", y: 500 }}
          loading={isLoadingProductData}
        />
      </Card>
    </Modal>
  )
}

export default AddBudgetProductModal
