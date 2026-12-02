import DataTable from "@components/DataTable"
import FilterRangePicker from "@components/Filter/FilterRangePicker"
import FilterSearch from "@components/Filter/FilterSearch"
import FilterSelect from "@components/Filter/FilterSelect"
import { isGranted, L } from "@lib/abpUtility"
import { appPermissionsCommission } from "@lib/appPermission.commission"
import {
  getParamValue,
  notifyError,
  notifySuccess,
  renderDateTime,
  StatusTag,
} from "@lib/helper"
import { downloadFile } from "@lib/helperFile"
import { OptionModel } from "@models/global"
import http from "@services/httpService"
import AppDataStore from "@stores/appDataStore"
import { Col, Row, Table, Tooltip } from "antd"
import dayjs from "dayjs"
import moment from "moment"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import { useGetApiServicesAppCommissionRequestGetAll } from "src/api/commission-request/commission-request"
import {
  useGetApiServicesAppCommissionGetAgentsByRole,
  useGetApiServicesAppCommissionGetCommissionPaged,
  useGetApiServicesAppCommissionGetLoaiGiaAll,
  useGetApiServicesAppCommissionGetLoaiHoaHongAll,
  useGetApiServicesAppCommissionGetLoaiNgayAll,
  useGetApiServicesAppCommissionGetProjectsByRole,
} from "src/api/commission/commission"
import {
  GetApiServicesAppCommissionRequestGetAllParams,
  SDJCRMApplicationCommissionPagedCommissionMasterDto,
} from "src/api/model"
import {
  getStatusRequestColor,
  getStatusRequestTextColor,
} from "../commissionPolicy/utils/statusOption"
import { truncateText } from "../commissionPolicy/utils/textUtils"
import CreateRequestModal from "./components/create/createRequestModal"
import RequestDetailDrawer from "./components/detail/requestDetailDrawer"
import "./index.less"

type IProps = {
  tabKey: string
  tabSelected: string
  appDataStore: AppDataStore
}

const DEFAULT_PAGE_SIZE = 10

const RequestList: React.FC<IProps> = ({
  tabKey,
  tabSelected,
  appDataStore,
}) => {
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false)
  const [isDetailDrawerVisible, setIsDetailDrawerVisible] = useState(false)
  const [selectedRequestId, setSelectedRequestId] = useState<
    number | undefined | null
  >(null)
  const [requestSessionId, setRequestSessionId] = useState<string | undefined>(
    undefined
  )
  const [refetchDetailData, setRefetchDetailData] = useState<() => void>()
  const [filter, setFilter] =
    useState<GetApiServicesAppCommissionRequestGetAllParams>({
      SkipCount: 0,
      MaxResultCount: DEFAULT_PAGE_SIZE,
    })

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

  const { data: hoahongData, isLoading: isLoadingHoaHong } =
    useGetApiServicesAppCommissionGetLoaiHoaHongAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.loaiHoaHong,
            })) as OptionModel[],
          }
        },
      },
    })

  const { data: loaiGiaData, isLoading: isLoadingLoaiGia } =
    useGetApiServicesAppCommissionGetLoaiGiaAll({
      query: {
        select: (data) => {
          return {
            ...data,
            result: data?.result?.map((item) => ({
              value: item.id,
              label: item.tenLoaiGia,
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

  const { data: chinhSachData, isLoading: isLoadingChinhSach } =
    useGetApiServicesAppCommissionGetCommissionPaged(
      {
        SkipCount: 0,
        MaxResultCount: 9999,
      },
      {
        query: {
          select: (data) => {
            return {
              ...data,
              result: data?.result?.items?.map((item) => ({
                value: item.id,
                label: item.tenChuongTrinh,
              })) as OptionModel[],
            }
          },
        },
      }
    )

  const { data, isLoading, refetch } =
    useGetApiServicesAppCommissionRequestGetAll(filter)

  const dataSource = data?.result?.items || []
  const totalCount = data?.result?.totalCount || 0

  // Handle URL search params for opening detail drawer
  const params = new URLSearchParams(window.location.search)
  const requestIdFromUrl = params.get("requestId")
  const sessionIdFromUrl = params.get("sessionId")

  useEffect(() => {
    const handler = () => {
      if (requestIdFromUrl) {
        setSelectedRequestId(Number(requestIdFromUrl))
        setRequestSessionId(sessionIdFromUrl || undefined)
        setIsDetailDrawerVisible(true)
      }
    }

    window.addEventListener("popstate", handler)
    handler() // Run on initial load

    return () => window.removeEventListener("popstate", handler)
  }, [requestIdFromUrl])

  // Check for URL params when component mounts or tab becomes active
  useEffect(() => {
    if (tabSelected === tabKey) {
      checkParamValue()
    }
  }, [tabSelected, tabKey])

  const checkParamValue = async () => {
    const params: any = getParamValue(window.location.search)
    if (params?.requestId) {
      setSelectedRequestId(Number(params.requestId))
      setIsDetailDrawerVisible(true)
    } else {
      setSelectedRequestId(null)
    }
  }

  const translateStatusesOption = [
    { value: 1, label: L("REQUEST_NOT_CREATED") },
    { value: 2, label: L("REQUEST_CREATED") },
    { value: 3, label: L("SETTLED") },
    { value: 4, label: L("PAID_STATUS") },
  ] as OptionModel[]

  const handleDownloadExport = useCallback(async () => {
    try {
      const exportParams = {
        ...filter,
      } as SDJCRMApplicationCommissionPagedCommissionMasterDto

      const response = await http.get("api/Export/ExportCommissionRequest", {
        responseType: "blob",
        params: exportParams,
      })

      downloadFile(response.data, "export_request.xlsx")

      notifySuccess(L("SUCCESS"), L(L("FILE_IMPORTED_FILE_SUCCESS")))
    } catch (error) {
      console.error("Download error:", error)
      notifyError(L("ERROR"), L("FILE_IMPORT_FILE_REQUIRED"))
    }
  }, [filter])

  const handleCreate = () => {
    setIsCreateModalVisible(true)
    setSelectedRequestId(null)
  }

  const handleUpdate = () => {
    setIsCreateModalVisible(true)
  }

  const cleanUpSearchParams = () => {
    const url = new URL(window.location.href)
    url.searchParams.delete("requestId")
    url.searchParams.delete("sessionId")
    window.history.replaceState({}, "", url.toString())
  }

  const handleCloseCreateOrUpdateDrawer = () => {
    setIsCreateModalVisible(false)
    if (!isDetailDrawerVisible) {
      setSelectedRequestId(null)
    }

    cleanUpSearchParams()
  }

  const handleCloseDetailDrawer = () => {
    setIsDetailDrawerVisible(false)
    if (!isCreateModalVisible) {
      setSelectedRequestId(null)
    }
    setRequestSessionId(undefined)

    cleanUpSearchParams()
  }

  const handleRefresh = () => {
    refetch()
  }

  const handleTableChange = useCallback(
    (pagination: any) => {
      const newSkipCount = (pagination.current - 1) * pagination.pageSize
      setFilter({
        ...filter,
        SkipCount: newSkipCount,
        MaxResultCount: pagination.pageSize,
      })
    },
    [filter]
  )

  const handleFilterChange = (newFilters) => {
    setFilter({ ...filter, ...newFilters, SkipCount: 0 })
  }

  const gotoDetail = (id?: number) => {
    setSelectedRequestId(id)
    setIsDetailDrawerVisible(true)
  }

  const currentPage = useMemo(
    () =>
      Math.floor(
        (filter.SkipCount || 0) / (filter.MaxResultCount || DEFAULT_PAGE_SIZE)
      ) + 1,
    [filter.SkipCount, filter.MaxResultCount]
  )

  const columns = [
    {
      title: L("STT"),
      dataIndex: "id",
      key: "id",
      width: 60,
      fixed: "left" as const,
    },
    {
      title: L("REQUEST_NAME"),
      dataIndex: "name",
      key: "name",
      width: 210,
      fixed: "left" as const,
      render: (text: string, record: any) => (
        <a onClick={() => gotoDetail(record.id)} style={{ color: "#2F80ED" }}>
          {text}
        </a>
      ),
    },
    {
      title: L("REQUEST_NUMBER"),
      dataIndex: "code",
      key: "code",
      width: 141,
      render: (text: string, record: any) => (
        <a onClick={() => gotoDetail(record.id)} style={{ color: "#2F80ED" }}>
          {text}
        </a>
      ),
    },
    {
      title: L("PO_SAP"),
      dataIndex: "codeSAP",
      key: "codeSAP",
      width: 127,
      render: (text: string) => (
        <a style={{ color: "#2F80ED" }}>{text || "-"}</a>
      ),
    },
    {
      title: L("PRINT_DATE"),
      dataIndex: "datePrint",
      key: "datePrint",
      width: 156,
      render: (date: string) =>
        date ? moment(date).format("DD/MM/YYYY") : "-",
    },
    {
      title: L("STATUS"),
      dataIndex: "statusID",
      key: "statusID",
      width: 150,
      render: (statusId: number, record: any) => (
        <StatusTag
          color={getStatusRequestColor(statusId)}
          backgroundColor={getStatusRequestTextColor(statusId)}
          value={record.statusName}
        />
      ),
    },
    {
      title: L("COMMISSION_TYPE"),
      dataIndex: "loaiHoaHong",
      key: "loaiHoaHong",
      width: 250,
      render: (text: string) => text || "-",
    },
    {
      title: L("DATE_TYPE"),
      dataIndex: "loaiNgay",
      key: "loaiNgay",
      width: 156,
      render: (text: string) => text || "-",
    },
    {
      title: L("PRICE_TYPE"),
      dataIndex: "loaiGia",
      key: "loaiGia",
      width: 300,
      render: (text: string) => text || "-",
    },
    {
      title: L("POLICY_NAME"),
      dataIndex: "tenChuongTrinh",
      key: "tenChuongTrinh",
      width: 358,
      render: (text: string) => text || "-",
    },
    {
      title: L("COMMISSION_AMOUNT"),
      dataIndex: "totalExcludeVAT",
      key: "totalExcludeVAT",
      width: 159,
      align: "right" as const,
      render: (value: number) => value?.toLocaleString("vi-VN") || "0",
    },
    {
      title: L("VAT_TAX"),
      dataIndex: "amountVAT",
      key: "amountVAT",
      width: 159,
      align: "right" as const,
      render: (value: number) => value?.toLocaleString("vi-VN") || "0",
    },
    {
      title: L("TOTAL_AMOUNT"),
      dataIndex: "totalPromotion",
      key: "totalPromotion",
      width: 159,
      align: "right" as const,
      render: (value: number) => value?.toLocaleString("vi-VN") || "0",
    },
    {
      title: L("PAID"),
      dataIndex: "totalPaid",
      key: "totalPaid",
      width: 159,
      align: "right" as const,
      render: (value: number) => value?.toLocaleString("vi-VN") || "0",
    },
    {
      title: L("REMAINING"),
      dataIndex: "totalLeft",
      key: "totalLeft",
      width: 159,
      align: "right" as const,
      render: (value: number) => value?.toLocaleString("vi-VN") || "0",
    },
    {
      title: L("PLATFORM_LIST"),
      dataIndex: "dsTenSan",
      key: "dsTenSan",
      width: 336,
      render: (text: string) => (
        <Tooltip title={text?.length > 70 ? text : undefined}>
          {truncateText(text, 70)}
        </Tooltip>
      ),
    },
    {
      title: L("PROJECT"),
      dataIndex: "maDA",
      key: "maDA",
      width: 139,
      render: (text: string) => {
        const result = projectsData?.result.find(
          (item) => item.value === text
        )?.label
        if (!result) return "-"
        return (
          <Tooltip title={result && result.length > 70 ? result : undefined}>
            {truncateText(result)}
          </Tooltip>
        )
      },
    },
    {
      title: L("PROCESSING_DATE"),
      dataIndex: "dateModify",
      key: "dateModify",
      width: 146,
      render: (date: string) => (date ? renderDateTime(date) : "-"),
    },
    {
      title: L("PROCESSOR"),
      dataIndex: "staffCreate",
      key: "staffCreate",
      width: 160,
      render: (text: string) => text || "-",
    },
    {
      title: L("DESCRIPTION"),
      dataIndex: "dienGiai",
      key: "dienGiai",
      width: 336,
      render: (text: string) => text || "-",
    },
    {
      title: L("APPLY_USER_UPDATE"),
      dataIndex: "staffModify",
      key: "staffModify",
      width: 200,
      render: (text: string) => <Tooltip title={text}>{text}</Tooltip>,
    },
    {
      title: L("APPLY_TIME_UPDATE"),
      dataIndex: "dateModify",
      key: "dateModify",
      width: 150,
      render: (text: string) => (
        <Tooltip title={text ? renderDateTime(text) : ""}>
          {text ? renderDateTime(text) : ""}
        </Tooltip>
      ),
    },
  ]

  const renderFilterComponent = () => (
    <div className="request-list-filters">
      <Row gutter={[8, 8]}>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("POLICY")}
            value={filter?.MaCS}
            onChange={(value) => handleFilterChange({ MaCS: value })}
            options={chinhSachData?.result || []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("PROJECT")}
            value={filter?.MaDA}
            onChange={(value) => handleFilterChange({ MaDA: value })}
            options={projectsData?.result || []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("_SAN")}
            value={filter?.MaSan}
            onChange={(value) => handleFilterChange({ MaSan: value })}
            options={agentsData?.result || []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterRangePicker
            allowClear={true}
            onChange={(value) =>
              handleFilterChange({
                TuNgay: value
                  ? dayjs(value[0]).endOf("days").toJSON()
                  : undefined,
                DenNgay: value
                  ? dayjs(value[1]).endOf("days").toJSON()
                  : undefined,
              })
            }
            value={
              filter?.TuNgay && filter?.DenNgay
                ? [dayjs(filter?.TuNgay), dayjs(filter?.DenNgay)]
                : []
            }
          />
        </Col>
      </Row>
      <Row gutter={[8, 8]} style={{ marginTop: 8 }}>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("COMMISSION_TYPE_FILTER")}
            value={filter?.MaLoaiHH}
            onChange={(value) => handleFilterChange({ MaLoaiHH: value })}
            options={hoahongData?.result || []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("DATE_TYPE_FILTER")}
            value={filter?.MaLoaiNgay}
            onChange={(value) => handleFilterChange({ MaLoaiNgay: value })}
            options={loaiNgayData?.result || []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("PRICE_TYPE_FILTER")}
            value={filter?.MaLoaiGia}
            onChange={(value) => handleFilterChange({ MaLoaiGia: value })}
            options={loaiGiaData?.result || []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("STATUS")}
            value={filter?.StatusId}
            onChange={(value) => handleFilterChange({ StatusId: value })}
            options={translateStatusesOption}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSearch
            placeholder={L("COMMISSION_TYPE_FILTER_KEYWORD")}
            onChange={(e) => handleFilterChange({ KeyWord: e.target?.value })}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("COMMISSION_TYPE_FILTER_EMPLOYEE_IN_CHARGE")}
            value={filter?.employeeId}
            onChange={(value) => handleFilterChange({ employeeId: value })}
            options={appDataStore?.listEmployee}
          />
        </Col>
      </Row>
    </div>
  )

  const paginationConfig = useMemo(
    () => ({
      pageSize: filter.MaxResultCount || DEFAULT_PAGE_SIZE,
      current: currentPage,
      total: totalCount || 0,
      onChange: handleTableChange,
      showSizeChanger: true,
      showQuickJumper: true,
      showTotal: (total: number) => `Total ${total} items`,
    }),
    [filter.MaxResultCount, currentPage, totalCount, handleTableChange]
  )

  return (
    <DataTable
      filterComponent={renderFilterComponent()}
      exportExcel={
        isGranted(appPermissionsCommission.commissionRequest.export)
          ? handleDownloadExport
          : undefined
      }
      onCreate={
        isGranted(appPermissionsCommission.commissionRequest.create)
          ? handleCreate
          : undefined
      }
      onRefresh={refetch}
      pagination={paginationConfig}
    >
      <Table
        size="middle"
        rowKey={(record) => record?.id || ""}
        columns={columns}
        dataSource={dataSource}
        loading={
          isLoading ||
          isLoadingProjects ||
          isLoadingAgents ||
          isLoadingHoaHong ||
          isLoadingLoaiGia ||
          isLoadingLoaiNgay ||
          isLoadingChinhSach
        }
        pagination={false}
        scroll={{
          x: 3500,
          scrollToFirstRowOnChange: true,
        }}
      />
      {isCreateModalVisible && (
        <CreateRequestModal
          visible={isCreateModalVisible}
          onCancel={handleCloseCreateOrUpdateDrawer}
          onOk={() => {
            setIsCreateModalVisible(false)
            handleRefresh()
            if (refetchDetailData) {
              refetchDetailData()
            }
          }}
          requestId={selectedRequestId ?? undefined}
        />
      )}
      {selectedRequestId && isDetailDrawerVisible && (
        <RequestDetailDrawer
          visible={isDetailDrawerVisible}
          requestId={selectedRequestId!}
          sessionId={requestSessionId}
          onClose={handleCloseDetailDrawer}
          onUpdate={handleUpdate}
          setRefetchDetailData={setRefetchDetailData}
        />
      )}
    </DataTable>
  )
}

export default RequestList
