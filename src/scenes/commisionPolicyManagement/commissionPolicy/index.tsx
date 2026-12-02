import DataTable from "@components/DataTable"
import FilterRangePicker from "@components/Filter/FilterRangePicker"
import FilterSearch from "@components/Filter/FilterSearch"
import FilterSelect from "@components/Filter/FilterSelect"
import { isGranted, L } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import { getParamValue, notifyError, notifySuccess } from "@lib/helper"
import { downloadFile } from "@lib/helperFile"
import { OptionModel } from "@models/global"
import http from "@services/httpService"
import { useQueryClient } from "@tanstack/react-query"
import { Col, Row, Table } from "antd"
import dayjs from "dayjs"
import { useCallback, useEffect, useMemo, useState } from "react"
import {
  getGetApiServicesAppCommissionGetCommissionAuditLogsQueryKey,
  useGetApiServicesAppCommissionGetAgentsByRole,
  useGetApiServicesAppCommissionGetCommissionPaged,
  useGetApiServicesAppCommissionGetLoaiGiaAll,
  useGetApiServicesAppCommissionGetLoaiHoaHongAll,
  useGetApiServicesAppCommissionGetLoaiNgayAll,
  useGetApiServicesAppCommissionGetProjectsByRole,
} from "src/api/commission/commission"
import { GetApiServicesAppCommissionGetCommissionPagedParams } from "src/api/model"
import getColumns from "./columns"
import { CommissionPolicyProvider } from "./CommissionPolicyContext"
import CreateOrUpdateCommissionPolicyDrawer from "./createForm/createOrUpdateCommissionPolicy"
import DetailCommissionPolicyDrawer from "./detailView/detailCommisionPolicy"
import { translateStatusesOption } from "./utils/statusOption"

type IProps = {
  tabKey: string
  tabSelected: string
}

const DEFAULT_PAGE_SIZE = 10

const CommissionPolicy: React.FC<IProps> = ({ tabKey, tabSelected }) => {
  const [filter, setFilter] =
    useState<GetApiServicesAppCommissionGetCommissionPagedParams>({
      SkipCount: 0,
      MaxResultCount: DEFAULT_PAGE_SIZE,
    })
  const [createOrEditVisible, setCreateOrEditVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined)
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)
  const [refetchDetailData, setRefetchDetailData] =
    useState<() => Promise<void>>()
  const queryClient = useQueryClient()

  const { data, isLoading, refetch } =
    useGetApiServicesAppCommissionGetCommissionPaged(filter)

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

  const currentPage = useMemo(
    () =>
      Math.floor(
        (filter.SkipCount || 0) / (filter.MaxResultCount || DEFAULT_PAGE_SIZE)
      ) + 1,
    [filter.SkipCount, filter.MaxResultCount]
  )

  // Handle URL search params for opening detail drawer
  const params = new URLSearchParams(window.location.search)
  const policyIdFromUrl = params.get("id")

  const sessionIdFromUrl = params.get("sessionId")

  useEffect(() => {
    const handler = () => {
      if (policyIdFromUrl) {
        setSelectedId(policyIdFromUrl)
        setSessionId(sessionIdFromUrl || undefined)
        setDetailVisible(true)
      }
    }

    window.addEventListener("popstate", handler)
    handler() // Run on initial load

    return () => window.removeEventListener("popstate", handler)
  }, [policyIdFromUrl])

  // Check for URL params when component mounts or tab becomes active
  useEffect(() => {
    if (tabSelected === tabKey) {
      checkParamValue()
    }
  }, [tabSelected, tabKey])

  const checkParamValue = async () => {
    const params: any = getParamValue(window.location.search)
    if (params?.id) {
      setSelectedId(params.id)
      setDetailVisible(true)
    } else {
      setSelectedId(undefined)
    }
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

  const gotoCreateOrEdit = (id?: string) => {
    setSelectedId(id)
    setCreateOrEditVisible(true)
  }

  const gotoDetail = (id?: string) => {
    setSelectedId(id)
    setDetailVisible(true)
    setCreateOrEditVisible(false)
  }

  const handleRefresh = () => {
    refetch()
  }

  const cleanUpSearchParams = () => {
    const url = new URL(window.location.href)
    url.searchParams.delete("id")
    url.searchParams.delete("sessionId")
    window.history.replaceState({}, "", url.toString())
  }

  const handleCreateOrEditDrawerClose = () => {
    setCreateOrEditVisible(false)
    if (!detailVisible) {
      setSelectedId(undefined)
    }
    setSessionId(undefined)
    cleanUpSearchParams()
  }

  const handleDetailDrawerClose = () => {
    setDetailVisible(false)
    if (!createOrEditVisible) {
      setSelectedId(undefined)
    }

    cleanUpSearchParams()
  }

  const handleDrawerOk = () => {
    refetchDetailData?.()
    // Refetches the change-history tab right away if it is open in the detail drawer;
    // otherwise marks it stale so it reloads next time the tab is opened.
    queryClient.invalidateQueries({
      queryKey: getGetApiServicesAppCommissionGetCommissionAuditLogsQueryKey(),
    })
    handleRefresh()
  }

  const handleDulicate = () => {
    setDetailVisible(false)
    setCreateOrEditVisible(true)
  }

  const columns = useMemo(() => getColumns(gotoDetail), [])

  const handleDownloadExport = useCallback(async () => {
    try {
      const exportParams = {
        ...filter,
      } as GetApiServicesAppCommissionGetCommissionPagedParams

      const response = await http.get("api/Export/ExportCommission", {
        responseType: "blob",
        params: exportParams,
      })

      downloadFile(response.data, "export_commission.xlsx")

      notifySuccess(L("SUCCESS"), L(L("FILE_IMPORTED_FILE_SUCCESS")))
    } catch (error) {
      console.error("Download error:", error)
      notifyError(L("ERROR"), L("FILE_IMPORT_FILE_REQUIRED"))
    }
  }, [filter])

  const filterComponent = () => (
    <>
      <Row gutter={[8, 8]} style={{ marginBottom: 8 }}>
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
        <Col sm={{ span: 6 }}>
          <FilterSearch
            placeholder={L("POLICY_NAME")}
            onChange={(e) => handleFilterChange({ KeyWord: e.target?.value })}
          />
        </Col>
      </Row>
      <Row gutter={[8, 8]}>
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
            placeholder={L("PRICE_TYPE_FILTER")}
            value={filter?.MaLoaiGia}
            onChange={(value) => handleFilterChange({ MaLoaiGia: value })}
            options={loaiGiaData?.result || []}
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
            placeholder={L("STATUS")}
            value={filter?.statusId}
            onChange={(value) => handleFilterChange({ statusId: value })}
            options={translateStatusesOption}
          />
        </Col>
      </Row>
    </>
  )

  const paginationConfig = useMemo(
    () => ({
      pageSize: filter.MaxResultCount || DEFAULT_PAGE_SIZE,
      current: currentPage,
      total: data?.result?.totalCount || 0,
      onChange: handleTableChange,
      showSizeChanger: true,
      showQuickJumper: true,
      showTotal: (total: number) => `Total ${total} items`,
    }),
    [
      filter.MaxResultCount,
      currentPage,
      data?.result?.totalCount,
      handleTableChange,
    ]
  )

  return (
    <>
      <DataTable
        filterComponent={filterComponent()}
        onCreate={
          isGranted(appPermissions.commission.create)
            ? gotoCreateOrEdit
            : undefined
        }
        exportExcel={
          isGranted(appPermissions.commission.export)
            ? handleDownloadExport
            : undefined
        }
        onRefresh={refetch}
        pagination={paginationConfig}
      >
        <Table
          size="middle"
          rowKey={(record: any) => record?.id}
          columns={columns}
          dataSource={data?.result?.items || []}
          pagination={false}
          loading={
            isLoading ||
            isLoadingHoaHong ||
            isLoadingProjects ||
            isLoadingAgents ||
            isLoadingLoaiGia ||
            isLoadingLoaiNgay
          }
          scroll={{
            x: "max-content",
            scrollToFirstRowOnChange: true,
          }}
        />
      </DataTable>

      <CommissionPolicyProvider>
        {createOrEditVisible && (
          <CreateOrUpdateCommissionPolicyDrawer
            id={selectedId}
            visible={createOrEditVisible}
            onCancel={handleCreateOrEditDrawerClose}
            onOk={handleDrawerOk}
          />
        )}

        {detailVisible && (
          <DetailCommissionPolicyDrawer
            id={selectedId}
            sessionId={sessionId}
            visible={detailVisible}
            onCancel={handleDetailDrawerClose}
            onEdit={() => gotoCreateOrEdit(selectedId)}
            onDuplicate={handleDulicate}
            refetchList={async () => await refetch()}
            setRefetchDetailData={setRefetchDetailData}
          />
        )}
      </CommissionPolicyProvider>
    </>
  )
}

export default CommissionPolicy
