import {
  CloseCircleOutlined,
  CloseOutlined,
  SaveOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { Button, Col, Modal, Row, Select, Table } from "antd"
import React, { useEffect, useState } from "react"
import {
  useGetApiServicesAppCommissionGetBlocks,
  useGetApiServicesAppCommissionGetProducts,
} from "src/api/commission/commission"
import { SDJCRMApplicationCommissionCommissionBlockResponseDto } from "src/api/model"
import { buildGetProductsParams } from "../utils/productParams"
import "./style.less"

type Props = {
  maDA: number | undefined
  selectedTowers?: any[]
  preSelectedItems?: any[]
  visible: boolean
  onClose: () => void
  onSave: (selectedItems: any[]) => void
}

const AddProductModal: React.FC<Props> = ({
  maDA,
  selectedTowers,
  preSelectedItems = [],
  visible,
  onClose,
  onSave,
}) => {
  const [selectedBlockId, setSelectedBlockId] = useState<number | undefined>(
    undefined
  )

  const { data: towerOptions = [], isLoading: isLoadingTowerData } =
    useGetApiServicesAppCommissionGetBlocks(
      {
        projectId: maDA,
      },
      {
        query: {
          enabled: !!maDA && !selectedTowers?.length,
          placeholderData: selectedTowers?.length
            ? (() => {
                const result =
                  selectedTowers?.map(
                    (block) =>
                      ({
                        id: block.Ma,
                        name: block.Ten,
                        maSap: block.MaSAP,
                      } as SDJCRMApplicationCommissionCommissionBlockResponseDto)
                  ) || []
                return {
                  result,
                  targetUrl: null,
                  success: true,
                  error: null,
                  unAuthorizedRequest: false,
                  __abp: true,
                  getResult: () => result,
                  isSuccess: () => true,
                }
              })()
            : undefined,
          select: (data) => {
            return (
              data?.result?.map((block) => ({
                value: block.id,
                label: block.name,
              })) || []
            )
          },
        },
      }
    )

  const towerIds =
    selectedTowers?.map((tower) => tower.Ma).join(",") || undefined

  const { data: productDataFromApi = [], isLoading: isLoadingProductData } =
    useGetApiServicesAppCommissionGetProducts(
      // Towers selected: the dropdown filter narrows blockIds (blockId is not sent).
      buildGetProductsParams(
        maDA,
        towerIds && selectedBlockId ? String(selectedBlockId) : towerIds,
        selectedBlockId
      ),
      {
        query: {
          enabled: !!maDA,
          select: (data) => {
            return (
              data?.result?.map((product, index) => ({
                Ma: product.id?.toString() || index.toString(),
                tower: product.blockName || "",
                MaSAP: product.maSAP || "",
                Ten: product.name || "",
              })) || []
            )
          },
        },
      }
    )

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
      dataIndex: "tower",
      key: "tower",
      width: 150,
    },
    {
      title: L("SAP_CODE"),
      dataIndex: "MaSAP",
      key: "MaSAP",
      width: 200,
    },
    {
      title: L("PRODUCT_NAME"),
      dataIndex: "Ten",
      key: "Ten",
      width: 200,
    },
  ]

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [selectedRows, setSelectedRows] = useState<any[]>([])
  const [filteredData, setFilteredData] = useState<any[]>([])

  useEffect(() => {
    setFilteredData(productDataFromApi)

    // Auto-select preSelectedItems that match the current tower filter
    if (productDataFromApi.length > 0 && preSelectedItems.length > 0) {
      const preSelectedIds = preSelectedItems.map((item) => item.Ma)
      const matchingItems = productDataFromApi.filter((item) =>
        preSelectedIds.includes(item.Ma)
      )

      if (matchingItems.length > 0) {
        const matchingKeys = matchingItems.map((item) => item.Ma)
        setSelectedRowKeys((prevKeys) => {
          const existingKeys = new Set(prevKeys)
          matchingKeys.forEach((key) => existingKeys.add(key))
          return Array.from(existingKeys)
        })
        setSelectedRows((prevRows) => {
          const existingRowsMap = new Map(prevRows.map((row) => [row.Ma, row]))
          matchingItems.forEach((item) => existingRowsMap.set(item.Ma, item))
          return Array.from(existingRowsMap.values())
        })
      }
    }
  }, [productDataFromApi, preSelectedItems])

  useEffect(() => {
    if (visible) {
      setFilteredData([])
      setSelectedRowKeys([])
      setSelectedRows([])
      setSelectedBlockId(undefined)
    }
  }, [visible])

  const handleSearch = (filters: any) => {
    const keyword = filters?.keyword?.toLowerCase() || ""

    let filtered = productDataFromApi

    if (keyword) {
      filtered = filtered.filter((item) =>
        Object.values(item).some((value) =>
          String(value).toLowerCase().includes(keyword)
        )
      )
    }

    setFilteredData(filtered)
  }

  const handleTowerFilterChange = (value: number | undefined) => {
    setSelectedBlockId(value)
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
      const allSelectedItems = productDataFromApi.filter((item) =>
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
            disabled={selectedRowKeys.length === 0}
          >
            {L("SAVE")}
          </Button>
        </div>
      }
    >
      <DataTable
        handleSearch={handleSearch}
        searchPlaceholder="SEARCH_BY_PRODUCT"
        multiActionComponent={
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={12}>
              <Select
                placeholder={L("TOWER_ZONE_NAME")}
                style={{ width: "100%" }}
                onChange={handleTowerFilterChange}
                value={selectedBlockId}
                allowClear
                loading={isLoadingTowerData}
              >
                {towerOptions.map((tower) => (
                  <Select.Option key={tower.value} value={tower.value}>
                    {tower.label}
                  </Select.Option>
                ))}
              </Select>
            </Col>
          </Row>
        }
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
          size="small"
          rowKey="Ma"
          bordered
          scroll={{ x: "max-content", y: 250 }}
          loading={isLoadingProductData}
        />
      </DataTable>
    </Modal>
  )
}

export default AddProductModal
