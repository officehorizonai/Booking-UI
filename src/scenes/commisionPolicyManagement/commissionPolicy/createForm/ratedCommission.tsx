import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { Button, Col, InputNumber, Row, Table } from "antd"
import React, { useEffect, useState } from "react"
import { SDJCRMApplicationCommissionCommissionDetailCreateDto } from "src/api/model"

type Props = {
  maLoaiChiTieu?: number
  data: SDJCRMApplicationCommissionCommissionDetailCreateDto[]
  onChange?: (
    data: SDJCRMApplicationCommissionCommissionDetailCreateDto[]
  ) => void
  isEdit?: boolean
  enablePagination?: boolean
}

const { align } = AppConsts

const RatedCommission: React.FC<Props> = ({
  maLoaiChiTieu,
  data,
  onChange,
  isEdit = false,
  enablePagination = true,
}) => {
  const [rateTableData, setRateTableData] = useState(data)
  const [editingKey, setEditingKey] = useState<number | null>(null)
  const [editingRecord, setEditingRecord] =
    useState<SDJCRMApplicationCommissionCommissionDetailCreateDto | null>(null)

  useEffect(() => {
    setRateTableData(data)
  }, [data])

  const isEditing = (record: any) => record.muc === editingKey

  const handleEditRate = (record: any) => {
    setEditingKey(record.muc)
    setEditingRecord({ ...record })
  }

  const handleCancelEdit = () => {
    setEditingKey(null)
    setEditingRecord(null)
  }

  const handleSaveRate = () => {
    if (editingRecord) {
      const updatedData = rateTableData.map((item) =>
        item.muc === editingRecord.muc ? editingRecord : item
      )
      setRateTableData(updatedData)
      onChange?.(updatedData)
      setEditingKey(null)
      setEditingRecord(null)
    }
  }

  const handleDeleteRate = (muc: number) => {
    const updatedData = rateTableData.filter((item) => item.muc !== muc)
    setRateTableData(updatedData)
    onChange?.(updatedData)
  }

  const handleAddRate = () => {
    const newRate = {
      muc: data.length + 1,
      target: 0,
      targetTo: 0,
      targetValueFrom: 0,
      targetValueTo: 0,
      tyLeHH: 0,
      tienMat: 0,
    } as SDJCRMApplicationCommissionCommissionDetailCreateDto
    const updatedData = [...rateTableData, newRate]
    setRateTableData(updatedData)
    onChange?.(updatedData)
    setEditingKey(data.length + 1)
    setEditingRecord(newRate)
  }

  const handleFieldChange = (field: string, value: any) => {
    if (editingRecord) {
      setEditingRecord({ ...editingRecord, [field]: value })
    }
  }

  const rateTableColumns = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      align: align.right,
      width: 60,
      render: (_text: any, _record: any, index: number) => {
        return index + 1
      },
    },
    {
      title: L("LEVEL"),
      dataIndex: "muc",
      key: "muc",
      align: align.right,
      width: 60,
      render: (text, record, index) => {
        const editable = isEditing(record)
        return editable ? (
          <InputNumber
            value={editingRecord?.muc || 0}
            onChange={(e) => handleFieldChange("muc", e)}
            size="small"
            min={0}
            className="full-width"
          />
        ) : (
          text
        )
      },
    },
    ...(maLoaiChiTieu && [1, 3, 4].includes(maLoaiChiTieu)
      ? [
          {
            title: L("TARGET_FROM"),
            dataIndex: "target",
            key: "target",
            align: align.right,
            width: 120,
            render: (text, record) => {
              const editable = isEditing(record)
              return editable ? (
                <InputNumber
                  value={editingRecord?.target || 0}
                  onChange={(e) => handleFieldChange("target", e)}
                  size="small"
                  min={0}
                  className="full-width"
                />
              ) : (
                text || 0
              )
            },
          },
          {
            title: L("TARGET_TO"),
            dataIndex: "targetTo",
            key: "targetTo",
            align: align.right,
            width: 120,
            render: (text, record) => {
              const editable = isEditing(record)
              return editable ? (
                <InputNumber
                  value={editingRecord?.targetTo || 0}
                  onChange={(e) => handleFieldChange("targetTo", e)}
                  size="small"
                  min={-1}
                  className="full-width"
                />
              ) : (
                text || 0
              )
            },
          },
        ]
      : []),
    ...(maLoaiChiTieu && [2, 3, 4].includes(maLoaiChiTieu)
      ? [
          {
            title: L("TARGET_VALUE_FROM"),
            dataIndex: "targetValueFrom",
            key: "targetValueFrom",
            width: 150,
            align: align.right,
            render: (text, record) => {
              const editable = isEditing(record)
              return editable ? (
                <InputNumber
                  value={editingRecord?.targetValueFrom || 0}
                  onChange={(e) => handleFieldChange("targetValueFrom", e)}
                  size="small"
                  min={0}
                  className="full-width"
                />
              ) : (
                text?.toLocaleString("vi-VN") || "0"
              )
            },
          },
          {
            title: L("TARGET_VALUE_TO"),
            dataIndex: "targetValueTo",
            key: "targetValueTo",
            width: 150,
            align: align.right,
            render: (text, record) => {
              const editable = isEditing(record)
              return editable ? (
                <InputNumber
                  value={editingRecord?.targetValueTo || 0}
                  onChange={(e) => handleFieldChange("targetValueTo", e)}
                  size="small"
                  min={-1}
                  className="full-width"
                />
              ) : (
                text?.toLocaleString("vi-VN") || "0"
              )
            },
          },
        ]
      : []),
    {
      title: L("PERCENTAGE"),
      dataIndex: "tyLeHH",
      key: "tyLeHH",
      align: align.right,
      width: 100,
      render: (text, record) => {
        const editable = isEditing(record)
        return editable ? (
          <InputNumber
            value={editingRecord?.tyLeHH || 0}
            onChange={(e) => handleFieldChange("tyLeHH", e)}
            size="small"
            min={0}
            className="full-width"
          />
        ) : (
          text + (text ? "%" : "")
        )
      },
    },
    {
      title: L("CASH_AMOUNT"),
      dataIndex: "tienMat",
      key: "tienMat",
      align: align.right,
      width: 150,
      render: (text, record) => {
        const editable = isEditing(record)
        return editable ? (
          <InputNumber
            value={editingRecord?.tienMat || 0}
            onChange={(e) => handleFieldChange("tienMat", e)}
            size="small"
            min={0}
            className="full-width"
          />
        ) : (
          text?.toLocaleString("vi-VN") || "0"
        )
      },
    },
    ...(isEdit
      ? [
          {
            title: "",
            key: "action",
            width: 80,
            render: (text, record) => {
              const editable = isEditing(record)
              return editable ? (
                <div className="flex gap-1">
                  <Button
                    type="link"
                    icon={<CheckCircleOutlined style={{ color: "#52c41a" }} />}
                    onClick={handleSaveRate}
                    size="middle"
                    title="Save"
                  />
                  <Button
                    type="link"
                    icon={<CloseCircleOutlined style={{ color: "#ff4d4f" }} />}
                    onClick={handleCancelEdit}
                    size="middle"
                    title="Cancel"
                  />
                </div>
              ) : (
                <div className="flex gap-1">
                  <Button
                    type="link"
                    icon={<EditOutlined style={{ color: "#1890ff" }} />}
                    onClick={() => handleEditRate(record)}
                    size="middle"
                    disabled={editingKey !== null || !isEdit}
                    title="Edit"
                  />
                  <Button
                    type="link"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleDeleteRate(record.muc)}
                    size="middle"
                    disabled={editingKey !== null || !isEdit}
                    title="Delete"
                  />
                </div>
              )
            },
          },
        ]
      : []),
  ]

  return (
    <Row gutter={16}>
      <Col span={24}>
        <DataTable
          onCreate={isEdit ? handleAddRate : undefined}
          textAddNew={L("BTN_ADD_NEW")}
          multiActionComponent={
            <h4 className="font-bold mb-3 text-primary">
              {L("RATED_COMMISSION_TABLE")}
            </h4>
          }
          pagination={
            enablePagination
              ? {
                  pageSize: 10,
                  total: rateTableData.length,
                }
              : false
          }
        >
          <Table
            columns={rateTableColumns}
            dataSource={rateTableData}
            pagination={false}
            size="small"
            rowKey="id"
            bordered
            scroll={{ x: "max-content" }}
          />
        </DataTable>
      </Col>
    </Row>
  )
}

export default RatedCommission
