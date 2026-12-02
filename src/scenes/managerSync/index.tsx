import { SyncOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import FilterRangePicker from "@components/Filter/FilterRangePicker"
import FilterSearch from "@components/Filter/FilterSearch"
import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import { L, isGranted } from "@lib/abpUtility"
import AppConsts, { appPermissions } from "@lib/appconst"
import {
  DestinationTypeEnum,
  LandSoftOrSAPEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import { renderDateTime } from "@lib/helper"
import ManagerSyncStore from "@stores/managerSync/managerSyncStore"
import Stores from "@stores/storeIdentifier"
import { Col, Row, Table } from "antd"
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import ViewDetailDataSync from "./ViewDetailDataSync"

const { syncStatus } = AppConsts
const landSoftOrSAPs = getOptionsFromEnum(LandSoftOrSAPEnum, "BUSSINESS_TYPE")
const destinationTypes = getOptionsFromEnum(
  DestinationTypeEnum,
  "DESTINATION_TYPE"
)

interface IProps {
  managerSyncStore: ManagerSyncStore
}

const ManagerSync = inject(Stores.ManagerSyncStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [showViewData, setShowViewData] = useState<boolean>(false)
    const [dataRecord, setDataRecord] = useState<any>(null)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.managerSyncStore.getAllSyncingLogs({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })

      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }

    const onReTrySync = async (id) => {
      await props.managerSyncStore.retrySync({ id }).then(() => {
        getAll()
      })
    }

    const renderFilterComponent = () => (
      <Row gutter={[4, 0]}>
        <Col sm={{ span: 5, offset: 0 }}>
          <FilterSearch
            placeholder={L("FILTER_DESTINATION_KEYWORD")}
            onChange={(e) => handleFilterChange({ keyword: e.target?.value })}
          />
        </Col>
        <Col sm={{ span: 5, offset: 0 }}>
          <FilterSelect
            placeholder={L("FILTER_DESTINATION_TYPE")}
            onChange={(value) => handleFilterChange({ destination: value })}
            options={destinationTypes}
          />
        </Col>
        <Col sm={{ span: 5, offset: 0 }}>
          <FilterSelect
            placeholder={L("FILTER_STATUS_SYNC")}
            onChange={(value) => handleFilterChange({ status: value })}
            options={syncStatus}
          />
        </Col>
        <Col sm={{ span: 7, offset: 0 }}>
          <FilterRangePicker
            allowClear={true}
            onChange={(value) =>
              handleFilterChange({
                fromDate: value
                  ? dayjs(value[0]).endOf("days").toJSON()
                  : undefined,
                toDate: value
                  ? dayjs(value[1]).endOf("days").toJSON()
                  : undefined,
              })
            }
            value={
              filters?.fromDate && filters?.toDate
                ? [dayjs(filters?.fromDate), dayjs(filters?.toDate)]
                : []
            }
          />
        </Col>
      </Row>
    )
    const columns = [
      {
        title: L("MANAGER_SYNC_LOG_UNIQUE_ID"),
        dataIndex: "uniqueId",
        key: "uniqueId",
        width: 250,
        ellipsis: false,
        render: (uniqueId) => uniqueId,
      },
      {
        title: L("MANAGER_SYNC_BUSSINESS_TYPE"),
        dataIndex: "type",
        key: "type",
        width: 350,
        ellipsis: false,
        render: (type) =>
          L(landSoftOrSAPs.find((x) => x.value === type)?.label ?? ""),
      },
      {
        title: L("MANAGER_SYNC_DATE_CREATED"),
        dataIndex: "creationTime",
        key: "creationTime",
        width: 250,
        ellipsis: false,
        render: (creationTime) => renderDateTime(creationTime),
      },
      {
        title: L("MANAGER_SYNC_DESTINATION_TYPE"),
        dataIndex: "destination",
        key: "destination",
        width: 150,
        ellipsis: false,
        render: (type) =>
          L(destinationTypes.find((x) => x.value === type)?.label ?? ""),
      },
      {
        title: L("MANAGER_SYNC_DESTINATION_URL"),
        dataIndex: "destinationUrl",
        key: "destinationUrl",
        width: 150,
        ellipsis: false,
        render: (destinationUrl) => destinationUrl,
      },
      {
        title: L("MANAGER_SYNC_IS_REQUEST_IN"),
        dataIndex: "isRequestIn",
        key: "isRequestIn",
        width: 150,
        align: "center" as const,
        ellipsis: false,
        render: (isRequestIn) => (isRequestIn ? L("SYNC_IN") : L("SYNC_OUT")),
      },
      {
        title: L("MANAGER_SYNC_STATUS"),
        dataIndex: "status",
        key: "status",
        width: 150,
        ellipsis: false,
        render: (status, item) => (
          <div className="d-flex justify-content-center">
            <p
              style={{
                color: status ? "#1E854A" : "#C8660E",
                backgroundColor: status ? "#BCF0D2" : "#FBD2B1",
                borderRadius: "8px",
                padding: "4px 8px",
                width: "fit-content",
                fontWeight: 600,
                textAlign: "center",
                fontSize: "12px",
                marginRight: "5px",
              }}
            >
              {L(status ? "SYNC_SUSSCESS" : "SYNC_FALIED")}
            </p>
            {item?.canRetry &&
              isGranted(appPermissions.setting.retryLandSoftAndSAPSyncLog) && (
                <SyncOutlined
                  onClick={() => onReTrySync(item.id)}
                  style={{
                    color: "#961212",
                  }}
                />
              )}
          </div>
        ),
      },
      {
        title: L("MANAGER_SYNC_MSG_GUID"),
        dataIndex: "msgGuid",
        key: "msgGuid",
        width: 250,
        ellipsis: false,
        render: (msgGuid) => msgGuid,
      },
      {
        title: L("MANAGER_SYNC_CREATED_BY"),
        dataIndex: "syncUser",
        key: "syncUser",
        width: 150,
        ellipsis: false,
        render: (syncUser) => syncUser?.displayName,
      },
      {
        title: L("MANAGER_SYNC_SYNC_CODE"),
        dataIndex: "maSPSAP",
        key: "maSPSAP",
        width: 150,
        align: "center" as const,
        ellipsis: false,
        render: (maSPSAP) => maSPSAP,
      },
      {
        title: L("MANAGER_SYNC_RESEND_NUMBER"),
        dataIndex: "retryCount",
        key: "retryCount",
        width: 150,
        align: "center" as const,
        ellipsis: false,
        render: (retryCount) => retryCount,
      },
      {
        title: L("MANAGER_SYNC_VIEW"),
        dataIndex: "id",
        key: "id",
        fixed: "right" as const,
        width: 150,
        ellipsis: false,
        render: (id, record) => (
          <a
            onClick={() => {
              setShowViewData(true)
              setDataRecord(record)
            }}
          >
            {L("MANAGER_SYNC_VIEW_DATA")}
          </a>
        ),
      },
    ]

    const {
      managerSyncStore: { tableData, isLoading },
    } = props
    return (
      <div className="p-2">
        <DataTable
          multiActionComponent={renderFilterComponent()}
          onRefresh={getAll}
          createPermission={
            appPermissions.setting.createAndUpdatePrintingTemplate
          }
          pagination={{
            pageSize: maxResultCount,
            total: tableData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey="id"
            columns={columns}
            dataSource={tableData?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              y: "calc(100vh - 300px)",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>

        <ViewDetailDataSync
          visible={showViewData}
          data={dataRecord}
          onClose={() => {
            setShowViewData(false)
            setDataRecord(null)
          }}
        />
      </div>
    )
  })
)
export default withRouter(ManagerSync)
