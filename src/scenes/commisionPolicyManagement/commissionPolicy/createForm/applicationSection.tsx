import { DeleteOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { Button, Col, Row, Table } from "antd"
import React, { useEffect, useState } from "react"
import AddFloorModal from "../modal/addFloorModal"
import AddProductModal from "../modal/addProductModal"
import ImportProductModal from "../modal/importProductModal"
import AddTowerModal from "../modal/addTowerModal"
import "./applicationSection.less"

type Props = {
  maDA: number | undefined
  dsSan: any[]
  dsKhu: any[]
  dsCan: any[]
  onDsSanChange?: (data: any[]) => void
  onDsKhuChange?: (data: any[]) => void
  onDsCanChange?: (data: any[]) => void
  isEdit?: boolean
}

const ApplicationSection: React.FC<Props> = ({
  maDA,
  dsSan,
  dsKhu,
  dsCan,
  onDsSanChange,
  onDsKhuChange,
  onDsCanChange,
  isEdit = false,
}) => {
  const [dsSanList, setDsSanList] = useState(dsSan)
  const [dsKhuList, setDsKhuList] = useState(dsKhu)
  const [dsCanList, setDsCanList] = useState(dsCan)

  // Modal state
  const [dsSanModalVisible, setDsSanModalVisible] = useState(false)
  const [dsKhuModalVisible, setDsKhuModalVisible] = useState(false)
  const [dsCanModalVisible, setDsCanModalVisible] = useState(false)
  const [importModalVisible, setImportModalVisible] = useState(false)

  useEffect(() => {
    setDsSanList(dsSan)
  }, [dsSan])

  useEffect(() => {
    setDsKhuList(dsKhu)
  }, [dsKhu])

  useEffect(() => {
    setDsCanList(dsCan)
  }, [dsCan])

  const handleDeleteFloorApplication = (id: string) => {
    const updatedData = dsSanList.filter((item) => item.Ma !== id)
    setDsSanList(updatedData)
    if (onDsSanChange) {
      onDsSanChange(updatedData)
    }
  }

  const handleDeleteTower = (id: string) => {
    const updatedData = dsKhuList.filter((item) => item.Ma !== id)
    setDsKhuList(updatedData)
    if (onDsKhuChange) {
      onDsKhuChange(updatedData)
    }
  }

  const handleDeleteProductApplication = (id: string) => {
    const updatedData = dsCanList.filter((item) => item.Ma !== id)
    setDsCanList(updatedData)
    if (onDsCanChange) {
      onDsCanChange(updatedData)
    }
  }

  const handleAddFloorApplication = () => {
    setDsSanModalVisible(true)
  }

  const handleSaveFloorApplication = (selectedItems: any[]) => {
    // Replace the entire list with the selected items from the modal
    setDsSanList(selectedItems)
    if (onDsSanChange) {
      onDsSanChange(selectedItems)
    }
  }

  const handleAddTower = () => {
    setDsKhuModalVisible(true)
  }

  const handleSaveTower = (selectedItems: any[]) => {
    // Replace the entire list with the selected items from the modal
    setDsKhuList(selectedItems)
    if (onDsKhuChange) {
      onDsKhuChange(selectedItems)
    }
  }

  const handleAddProductApplication = () => {
    setDsCanModalVisible(true)
  }

  const handleSaveProductApplication = (selectedItems: any[]) => {
    // Replace the entire list with the selected items from the modal
    setDsCanList(selectedItems)
    if (onDsCanChange) {
      onDsCanChange(selectedItems)
    }
  }

  // Floor Application List columns
  const floorApplicationColumns = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      width: 55,
    },
    {
      title: L("COMPANY_NAME"),
      dataIndex: "Ten",
      key: "Ten",
      width: 200,
    },
    ...(isEdit === true
      ? [
          {
            title: "",
            key: "action",
            width: 50,
            render: (text, record) => (
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteFloorApplication(record.Ma)}
                size="small"
                disabled={!isEdit}
              />
            ),
          },
        ]
      : []),
  ]

  // Tower List columns
  const towerColumns = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      width: 50,
      render: (text, record, index) => index + 1,
    },
    {
      title: L("BLOCK_NAME"),
      dataIndex: "Ma",
      key: "Ma",
      width: 100,
    },
    {
      title: L("SAP_CODE"),
      dataIndex: "MaSAP",
      key: "MaSAP",
      width: 50,
    },
    {
      title: L("TOWER_LIST_DISPLAY_NAME"),
      dataIndex: "Ten",
      key: "Ten",
      width: 100,
    },
    ...(isEdit === true
      ? [
          {
            title: "",
            key: "action",
            width: 50,
            render: (text, record) => (
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteTower(record.Ma)}
                size="small"
                disabled={!isEdit}
              />
            ),
          },
        ]
      : []),
  ]

  // Product Application List columns
  const productApplicationColumns = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      width: 55,
    },
    {
      title: "Tên tháp/khu",
      dataIndex: "tower",
      key: "tower",
      width: 100,
    },
    {
      title: L("SAP_CODE"),
      dataIndex: "MaSAP",
      key: "MaSAP",
      width: 100,
    },
    {
      title: L("PRODUCT_NAME"),
      dataIndex: "Ten",
      key: "Ten",
      width: 100,
    },
    ...(isEdit === true
      ? [
          {
            title: "",
            key: "action",
            width: 55,
            render: (text, record) => (
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteProductApplication(record.Ma)}
                size="small"
                disabled={!isEdit}
              />
            ),
          },
        ]
      : []),
  ]

  return (
    <>
      <Row gutter={16}>
        {/* Floor Application List Section */}
        <Col span={8}>
          <div
            className="mb-4"
            style={{
              height: "350px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <DataTable
              onCreate={isEdit ? handleAddFloorApplication : undefined}
              textAddNew={L("BTN_ADD_NEW")}
              multiActionComponent={
                <h4 className="font-bold mb-3 text-primary">
                  {L("FLOOR_APPLICATION_LIST")}
                </h4>
              }
              tableLineStyle={{ flex: 1, minHeight: 0 }}
            >
              <div style={{ height: "300px", overflow: "hidden" }}>
                <Table
                  className="table"
                  style={{ flex: 1, display: "flex", flexDirection: "column" }}
                  columns={floorApplicationColumns}
                  dataSource={dsSanList.map((item, index) => ({
                    ...item,
                    index: index + 1,
                  }))}
                  pagination={false}
                  size="small"
                  rowKey="id"
                  bordered
                  scroll={{ x: "max-content", y: 250 }}
                />
              </div>
            </DataTable>
          </div>
        </Col>

        {/* Floor Distribution List Section */}
        <Col span={8}>
          <div
            className="mb-4"
            style={{
              height: "350px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <DataTable
              onCreate={isEdit ? handleAddTower : undefined}
              textAddNew={L("BTN_ADD_NEW")}
              multiActionComponent={
                <h4 className="font-bold mb-3 text-primary">
                  {L("FLOOR_DISTRIBUTION_LIST")}
                </h4>
              }
              tableLineStyle={{ flex: 1, minHeight: 0 }}
            >
              <div style={{ height: "300px", overflow: "hidden" }}>
                <Table
                  className="table"
                  style={{ flex: 1, display: "flex", flexDirection: "column" }}
                  columns={towerColumns}
                  dataSource={dsKhuList.map((item, index) => ({
                    ...item,
                    index: index + 1,
                  }))}
                  pagination={false}
                  size="small"
                  rowKey="id"
                  bordered
                  scroll={{ x: "max-content", y: 250 }}
                />
              </div>
            </DataTable>
          </div>
        </Col>

        {/* Product Application List Section */}
        <Col span={8}>
          <div
            className="mb-4"
            style={{
              height: "350px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <DataTable
              onCreate={isEdit ? handleAddProductApplication : undefined}
              textAddNew={L("BTN_ADD_NEW")}
              actionComponent={
                isEdit && (
                  <Button
                    className="button-secondary mr-1"
                    disabled={!maDA}
                    onClick={() => setImportModalVisible(true)}
                  >
                    {L("BUDGET_IMPORT_UNIT_BTN")}
                  </Button>
                )
              }
              multiActionComponent={
                <h4 className="font-bold mb-3 text-primary">
                  {L("PRODUCT_APPLICATION_LIST")}
                </h4>
              }
              tableLineStyle={{ flex: 1, minHeight: 0 }}
            >
              <div style={{ height: "300px", overflow: "hidden" }}>
                <Table
                  className="table"
                  style={{ flex: 1, display: "flex", flexDirection: "column" }}
                  columns={productApplicationColumns}
                  dataSource={dsCanList.map((item, index) => ({
                    ...item,
                    index: index + 1,
                  }))}
                  pagination={false}
                  size="small"
                  rowKey="id"
                  bordered
                  scroll={{ x: "max-content", y: 250 }}
                />
              </div>
            </DataTable>
          </div>
        </Col>
      </Row>

      {dsSanModalVisible && (
        <AddFloorModal
          visible={dsSanModalVisible}
          onClose={() => setDsSanModalVisible(false)}
          onSave={handleSaveFloorApplication}
          preSelectedItems={dsSanList}
        />
      )}

      {dsKhuModalVisible && (
        <AddTowerModal
          maDA={maDA}
          visible={dsKhuModalVisible}
          onClose={() => setDsKhuModalVisible(false)}
          onSave={handleSaveTower}
          preSelectedItems={dsKhuList}
        />
      )}

      {dsCanModalVisible && (
        <AddProductModal
          maDA={maDA}
          selectedTowers={dsKhuList}
          visible={dsCanModalVisible}
          onClose={() => setDsCanModalVisible(false)}
          onSave={handleSaveProductApplication}
          preSelectedItems={dsCanList}
        />
      )}

      {importModalVisible && (
        <ImportProductModal
          maDA={maDA}
          selectedTowers={dsKhuList}
          visible={importModalVisible}
          onClose={() => setImportModalVisible(false)}
          onSave={handleSaveProductApplication}
        />
      )}
    </>
  )
}

export default ApplicationSection
