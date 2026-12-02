import DataTable from "@components/DataTable"
import FilterRangePicker from "@components/Filter/FilterRangePicker"
import FilterSearch from "@components/Filter/FilterSearch"
import FilterSelect from "@components/Filter/FilterSelect"
import { L } from "@lib/abpUtility"
import { OptionModel } from "@models/global"
import { Button, Col, Modal, Radio, Row, Table } from "antd"
import type { ColumnsType } from "antd/es/table"
import dayjs from "dayjs"
import React, { useState } from "react"
import {
  useGetApiServicesAppCommissionGetAgentsByRole,
  useGetApiServicesAppCommissionGetCommissionPaged,
  useGetApiServicesAppCommissionGetProjectsByRole,
} from "src/api/commission/commission"
import { SDJCRMApplicationCommissionCommissionResponseDto } from "src/api/model"

type Props = {
  visible: boolean
  onCancel: () => void
  onSelect: (policy: SDJCRMApplicationCommissionCommissionResponseDto) => void
  selectedPolicyId?: number
}

const SelectCommissionPolicyModal: React.FC<Props> = ({
  visible,
  onCancel,
  onSelect,
  selectedPolicyId,
}) => {
  const [selectedPolicy, setSelectedPolicy] = useState<number | undefined>(
    selectedPolicyId
  )
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [filter, setFilter] = useState<{ [key: string]: any }>({})
  const [viewFloorListModal, setViewFloorListModal] = useState(false)
  const [selectedFloorList, setSelectedFloorList] = useState<string[]>([])
  const { data: projectsData, isLoading: isLoadingProjects } =
    useGetApiServicesAppCommissionGetProjectsByRole({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result
              ?.filter((_) => (_?.id || 0) > 0)
              .map((item) => ({
                value: item.id,
                label: item.name,
              })) as OptionModel[],
          }
        },
      },
    })
  const skipCount = (currentPage - 1) * pageSize

  const { data: policiesData, isLoading } =
    useGetApiServicesAppCommissionGetCommissionPaged(
      {
        SkipCount: skipCount,
        MaxResultCount: pageSize,
        Keyword: filter?.Keyword || undefined,
        MaDA: filter?.MaDA || undefined,
        MaSan: filter?.MaSan || undefined,
        TuNgay: filter?.TuNgay || undefined,
        DenNgay: filter?.DenNgay || undefined,
        IsDuyet: true,
      },
      {
        query: {
          enabled: visible,
        },
      }
    )

  const { data: agentsData, isLoading: isLoadingAgents } =
    useGetApiServicesAppCommissionGetAgentsByRole({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.name,
            })) as OptionModel[],
          }
        },
      },
    })

  const dataSource = policiesData?.result?.items || []
  const totalCount = policiesData?.result?.totalCount || 0

  const columns: ColumnsType<SDJCRMApplicationCommissionCommissionResponseDto> =
    [
      {
        title: "",
        key: "radio",
        width: 60,
        align: "center",
        render: (_, record) => (
          <Radio
            checked={selectedPolicy === record.id}
            onChange={() => setSelectedPolicy(record.id)}
          />
        ),
      },
      {
        title: "STT",
        dataIndex: "id",
        key: "id",
        width: 80,
        align: "center",
      },
      {
        title: L("COMMISSION_TYPE"),
        dataIndex: "loaiHoaHong",
        key: "loaiHoaHong",
        width: 192,
        render: (value) => (
          <div className="text-truncate-3">{value || "-"}</div>
        ),
      },
      {
        title: L("DATE_TYPE"),
        dataIndex: "loaiNgay",
        key: "loaiNgay",
        width: 122,
        render: (value) => (
          <div className="text-truncate-3">{value || "-"}</div>
        ),
      },
      {
        title: L("PRICE_TYPE"),
        dataIndex: "loaiGia",
        key: "loaiGia",
        width: 178,
        render: (value) => (
          <div className="text-truncate-3">{value || "-"}</div>
        ),
      },
      {
        title: L("PROGRAM_NAME"),
        dataIndex: "tenChuongTrinh",
        key: "tenChuongTrinh",
        width: 331,
        render: (value) => (
          <div className="text-truncate-3">{value || "-"}</div>
        ),
      },
      {
        title: L("FLOOR_LIST"),
        key: "dsTenSan",
        width: 300,
        render: (_, record) => {
          const value = record.dsTenSan
          if (!value) return "-"

          // Check if text is truncated by comparing length
          const isTruncated = value.length > 30 // Approximate character limit for 200px width

          return (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                className="text-truncate-3"
                style={{
                  maxWidth: "200px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {value}
              </div>
              {isTruncated && (
                <Button
                  type="link"
                  size="small"
                  style={{ padding: 0, height: "auto" }}
                  onClick={() => {
                    setSelectedFloorList(
                      value
                        ?.split(",")
                        ?.map((_, index) => `${index + 1}. ${_.trim()}`) || []
                    )
                    setViewFloorListModal(true)
                  }}
                >
                  {L("VIEW_DETAILS")}
                </Button>
              )}
            </div>
          )
        },
      },
      {
        title: L("PROJECT"),
        dataIndex: "tenDA",
        key: "tenDA",
        render: (value) => (
          <div className="text-truncate-3">{value || "-"}</div>
        ),
      },
    ]

  const handleSave = () => {
    if (selectedPolicy) {
      const policy = dataSource.find((p) => p.id === selectedPolicy)
      if (policy) {
        onSelect(policy)
      }
    }
    onCancel()
  }

  const handleSearch = (key, value) => {
    console.log(key, value)
    setFilter((prev) => ({ ...prev, [key]: value }))

    setCurrentPage(1) // Reset to first page when searching
  }

  const handleTableChange = (pagination: any) => {
    setCurrentPage(pagination.current)
    setPageSize(pagination.pageSize)
  }

  return (
    <Modal
      open={visible}
      onCancel={onCancel}
      onOk={handleSave}
      title={L("SELECT_COMMISSION_POLICY")}
      width={1600}
      okText={L("BTN_SELECT_AND_CLOSE")}
      cancelText={L("CLOSE")}
      okButtonProps={{ disabled: !selectedPolicy }}
    >
      <Row gutter={[4, 8]} style={{ marginBottom: 16 }}>
        <Col sm={{ span: 6 }}>
          <label style={{ marginBottom: 4, display: "block" }}>
            {L("TU_NGAY_DEN_NGAY")}
          </label>
          <FilterRangePicker
            allowClear
            value={
              filter?.TuNgay && filter?.DenNgay
                ? [dayjs(filter?.TuNgay), dayjs(filter?.DenNgay)]
                : []
            }
            onChange={(value) => {
              handleSearch(
                "TuNgay",
                value ? dayjs(value[0]).startOf("day").toJSON() : undefined
              )
              handleSearch(
                "DenNgay",
                value ? dayjs(value[1]).endOf("day").toJSON() : undefined
              )
            }}
          />
        </Col>
        <Col sm={{ span: 6, offset: 0 }}>
          <label style={{ marginBottom: 4, display: "block" }}>
            {L("PROJECT")}
          </label>
          <FilterSelect
            placeholder={L("PROJECT")}
            onChange={(value) => handleSearch("MaDA", value)}
            options={projectsData?.result || []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <label style={{ marginBottom: 4, display: "block" }}>
            {L("_SAN")}
          </label>
          <FilterSelect
            placeholder={L("_SAN")}
            value={filter?.MaSan}
            onChange={(value) => handleSearch("MaSan", value)}
            options={agentsData?.result || []}
          />
        </Col>
        <Col sm={{ span: 24, offset: 0 }}>
          <label style={{ marginBottom: 4, display: "block" }}>
            {L("SEARCH_PROGRAM_NAME")}
          </label>

          <FilterSearch
            placeholder={L("ENTER_PROGRAM_NAME")}
            onChange={(e) => handleSearch("Keyword", e.target.value)}
          />
        </Col>
      </Row>

      <DataTable
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: totalCount,
          showSizeChanger: true,
          pageSizeOptions: ["5", "10", "20", "50"],
          showTotal: (total) => `${L("TOTAL")} ${total} ${L("ITEMS")}`,
          onChange: ({ current }: { current: number; pageSize: number }) =>
            setCurrentPage(current),
        }}
      >
        <Table
          columns={columns}
          dataSource={dataSource}
          rowKey="id"
          loading={isLoading || isLoadingProjects || isLoadingAgents}
          pagination={false}
          onChange={handleTableChange}
          scroll={{ x: "max-content", y: 400 }}
          virtual
          size="large"
        />
      </DataTable>

      {/* Floor List Detail Modal */}
      <Modal
        open={viewFloorListModal}
        onCancel={() => setViewFloorListModal(false)}
        onOk={() => setViewFloorListModal(false)}
        title={L("FLOOR_LIST")}
        width={600}
        cancelButtonProps={{ style: { display: "none" } }}
        okText={L("CLOSE")}
      >
        <div
          style={{
            padding: "16px 0",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {selectedFloorList?.join("\n") || "-"}
        </div>
      </Modal>
    </Modal>
  )
}

export default SelectCommissionPolicyModal
