import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { OptionModel } from "@models/global"
import { Button, Col, Input, InputNumber, Row, Select, Table } from "antd"
import React, { useEffect, useState } from "react"
import {
  useGetApiServicesAppCommissionGetLoaiDieuKienAll,
  useGetApiServicesAppCommissionGetLoaiNgayAll,
} from "src/api/commission/commission"
import { SDJCRMApplicationCommissionLichThanhToanCreateDto } from "src/api/model"
import "./createOrUpdateCommissionPolicy.css"

type ScheduleCommissionProps = {
  data: SDJCRMApplicationCommissionLichThanhToanCreateDto[]
  onChange?: (data: SDJCRMApplicationCommissionLichThanhToanCreateDto[]) => void
  isEdit?: boolean
  enablePagination?: boolean
}

const { align } = AppConsts

const ScheduleCommission: React.FC<ScheduleCommissionProps> = ({
  data,
  onChange,
  isEdit = false,
  enablePagination = true,
}) => {
  const { data: loaiDieuKienData, isLoading: isLoadingLoaiDieuKien } =
    useGetApiServicesAppCommissionGetLoaiDieuKienAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.tenLoaiDieuKien,
            })) as OptionModel[],
          }
        },
      },
    })

  const { data: loaiNgayData, isLoading: isLoadingLoaiNgay } =
    useGetApiServicesAppCommissionGetLoaiNgayAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.tenLoaiNgay,
            })) as OptionModel[],
          }
        },
      },
    })

  const [paymentScheduleData, setPaymentScheduleData] = useState(data)
  const [editingScheduleKey, setEditingScheduleKey] = useState<
    number | null | undefined
  >(null)
  const [editingScheduleRecord, setEditingScheduleRecord] =
    useState<SDJCRMApplicationCommissionLichThanhToanCreateDto | null>(null)

  useEffect(() => {
    setPaymentScheduleData(data)
  }, [data])

  const isEditingSchedule = (
    record: SDJCRMApplicationCommissionLichThanhToanCreateDto
  ) => record.dotTT === editingScheduleKey

  const handleEditSchedule = (
    record: SDJCRMApplicationCommissionLichThanhToanCreateDto
  ) => {
    setEditingScheduleKey(record.dotTT)
    setEditingScheduleRecord({ ...record })
  }

  const handleCancelEditSchedule = () => {
    setEditingScheduleKey(null)
    setEditingScheduleRecord(null)
  }

  const handleSaveSchedule = () => {
    if (editingScheduleRecord) {
      const updatedData = paymentScheduleData.map((item) =>
        item.dotTT === editingScheduleRecord.dotTT
          ? editingScheduleRecord
          : item
      )
      setPaymentScheduleData(updatedData)
      onChange?.(updatedData)
      setEditingScheduleKey(null)
      setEditingScheduleRecord(null)
    }
  }

  const handleDeleteSchedule = (dotTT: number | null | undefined) => {
    const updatedData = paymentScheduleData.filter(
      (item) => item.dotTT !== dotTT
    )
    setPaymentScheduleData(updatedData)
    onChange?.(updatedData)
  }

  const handleAddSchedule = () => {
    const newSchedule = {
      dotTT: data.length + 1,
      tyLeTT: null,
      maLoaiDieuKien: null,
      giaTriDotTT: null,
      tyLeDotTT: null,
      giaTriLoaiNgay: null,
      dienGiai: null,
    } as SDJCRMApplicationCommissionLichThanhToanCreateDto
    const updatedData = [...paymentScheduleData, newSchedule]
    setPaymentScheduleData(updatedData)
    onChange?.(updatedData)
    setEditingScheduleKey(data.length + 1)
    setEditingScheduleRecord(newSchedule)
  }

  const handleScheduleFieldChange = (field: string, value: any) => {
    if (editingScheduleRecord) {
      setEditingScheduleRecord({ ...editingScheduleRecord, [field]: value })
    }
  }

  const paymentScheduleColumns = [
    {
      title: L("TABLE_INDEX"),
      dataIndex: "index",
      key: "index",
      align: align.right,
      width: 60,
      render: (text, record, index) => index + 1,
    },
    {
      title: L("PAYMENT_STAGE_AND_RATE"),
      children: [
        {
          title: L("_STAGE"),
          dataIndex: "dotTT",
          key: "dotTT",
          align: align.right,
          width: 80,
          render: (text, record) => {
            const editable = isEditingSchedule(record)
            return editable ? (
              <InputNumber
                value={editingScheduleRecord?.dotTT || 0}
                onChange={(value) => handleScheduleFieldChange("dotTT", value)}
                size="small"
                min={0}
                className="full-width"
              />
            ) : (
              text
            )
          },
        },
        {
          title: L("RATIO"),
          dataIndex: "tyLeTT",
          key: "tyLeTT",
          align: align.right,
          width: 80,
          render: (text, record) => {
            const editable = isEditingSchedule(record)
            return editable ? (
              <InputNumber
                value={editingScheduleRecord?.tyLeTT || undefined}
                onChange={(value) => handleScheduleFieldChange("tyLeTT", value)}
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
          title: L("CONDITION_TYPE"),
          dataIndex: "maLoaiDieuKien",
          key: "maLoaiDieuKien",
          width: 150,
          render: (text, record) => {
            const editable = isEditingSchedule(record)
            return editable ? (
              <Select
                value={editingScheduleRecord?.maLoaiDieuKien}
                onChange={(value) =>
                  handleScheduleFieldChange("maLoaiDieuKien", value)
                }
                size="small"
                className="w-100"
                popupClassName="select-dropdown-wrap"
                options={loaiDieuKienData?.result || []}
              />
            ) : (
              <span>
                {
                  loaiDieuKienData?.result.find((item) => item.value === text)
                    ?.label
                }
              </span>
            )
          },
        },
      ],
    },
    {
      title: L("BY_PAYMENT_CONDITION"),
      children: [
        {
          title: L("STAGE_TT"),
          dataIndex: "giaTriDotTT",
          key: "giaTriDotTT",
          align: align.right,
          width: 80,
          render: (text, record) => {
            const editable = isEditingSchedule(record)
            return editable ? (
              <InputNumber
                value={editingScheduleRecord?.giaTriDotTT || undefined}
                onChange={(value) =>
                  handleScheduleFieldChange("giaTriDotTT", value)
                }
                size="small"
                min={0}
                className="full-width"
              />
            ) : (
              text
            )
          },
        },
        {
          title: L("RATIO_TT"),
          dataIndex: "tyLeDotTT",
          key: "tyLeDotTT",
          width: 80,
          align: align.right,
          render: (text, record) => {
            const editable = isEditingSchedule(record)
            return editable ? (
              <InputNumber
                value={editingScheduleRecord?.tyLeDotTT || undefined}
                onChange={(value) =>
                  handleScheduleFieldChange("tyLeDotTT", value)
                }
                size="small"
                min={0}
                className="full-width"
              />
            ) : (
              text + (text ? "%" : "")
            )
          },
        },
      ],
    },
    {
      title: L("BY_DATE_CONDITION"),
      children: [
        {
          title: L("DATE_TYPE_VALUE"),
          dataIndex: "giaTriLoaiNgay",
          key: "giaTriLoaiNgay",
          width: 150,
          render: (text, record) => {
            const editable = isEditingSchedule(record)
            return editable ? (
              <Select
                value={editingScheduleRecord?.giaTriLoaiNgay}
                onChange={(value) =>
                  handleScheduleFieldChange("giaTriLoaiNgay", value)
                }
                size="small"
                className="w-100"
                popupClassName="select-dropdown-wrap"
                options={loaiNgayData?.result || []}
              />
            ) : (
              <span>
                {
                  loaiNgayData?.result.find((item) => item.value === text)
                    ?.label
                }
              </span>
            )
          },
        },
      ],
    },
    {
      title: L("OTHER_INFO"),
      children: [
        {
          title: L("EXPLANATION"),
          dataIndex: "dienGiai",
          key: "dienGiai",
          width: 200,
          render: (text, record) => {
            const editable = isEditingSchedule(record)
            return editable ? (
              <Input
                value={editingScheduleRecord?.dienGiai || null || undefined}
                onChange={(e) =>
                  handleScheduleFieldChange("dienGiai", e.target.value)
                }
                size="small"
              />
            ) : (
              text
            )
          },
        },
      ],
    },
    ...(isEdit
      ? [
          {
            title: "",
            key: "action",
            width: 80,
            fixed: "right" as "right",
            render: (text, record) => {
              const editable = isEditingSchedule(record)
              return editable ? (
                <div className="flex gap-1">
                  <Button
                    type="link"
                    icon={<CheckCircleOutlined style={{ color: "#52c41a" }} />}
                    onClick={handleSaveSchedule}
                    size="middle"
                    title="Save"
                  />
                  <Button
                    type="link"
                    icon={<CloseCircleOutlined style={{ color: "#ff4d4f" }} />}
                    onClick={handleCancelEditSchedule}
                    size="middle"
                    title="Cancel"
                  />
                </div>
              ) : (
                <div className="flex gap-1">
                  <Button
                    type="link"
                    icon={<EditOutlined style={{ color: "#1890ff" }} />}
                    onClick={() => handleEditSchedule(record)}
                    size="large"
                    disabled={!isEdit}
                    title="Edit"
                  />
                  <Button
                    type="link"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleDeleteSchedule(record.dotTT)}
                    size="middle"
                    disabled={!isEdit}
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
          onCreate={isEdit ? handleAddSchedule : undefined}
          textAddNew={L("BTN_ADD_NEW")}
          multiActionComponent={
            <h4 className="font-bold mb-3 text-primary">
              {L("SCHEDULE_COMMISSION_TABLE")}
            </h4>
          }
          pagination={
            enablePagination
              ? {
                  pageSize: 10,
                  total: paymentScheduleData.length,
                }
              : false
          }
        >
          <Table
            columns={paymentScheduleColumns}
            dataSource={paymentScheduleData}
            pagination={false}
            loading={isLoadingLoaiDieuKien || isLoadingLoaiNgay}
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

export default ScheduleCommission
