import * as React from "react"

import DataTable from "@components/DataTable"
import { L, isGranted } from "@lib/abpUtility"
import { Badge, Button, Col, Empty, Row, Spin, Switch, Table } from "antd"
import { inject, observer } from "mobx-react"
import gettColumns from "./components/columns"
import DetailModal from "./components/detail"

import {
  CalendarOutlined,
  DownloadOutlined,
  FilterFilled,
  HourglassOutlined,
  SyncOutlined,
} from "@ant-design/icons/lib/icons"
import ExportCofiguration from "@components/Export/exportCofiguration"
import FilterRangePicker from "@components/Filter/FilterRangePicker"
import FilterSelect from "@components/Filter/FilterSelect"
import ImportDataExcel from "@components/ImportData/ImportData"
import withRouter from "@components/Layout/Router/withRouter"
import AppConsts, {
  SignalIgnoreNotificationSiteSurvey,
  appPermissions,
} from "@lib/appconst"
import {
  AccountTypeEnum,
  BookingFilterTimeTypeEnum,
  BookingPaymentStatusEnum,
  BookingStatusEnum,
  LandSoftSyncStatusEnum,
  ModuleEnum,
  SignalRNotificationEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import {
  RenderCountDownByMinute,
  StatusTag,
  getParamValue,
  renderDateTime,
  useAbpEvent,
  useIsMobile,
  useSignalREvent,
} from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import BookingStore from "@stores/booking/bookingStore"
import ImportStore from "@stores/common/importStore"
import SessionStore from "@stores/sessionStore"
import Stores from "@stores/storeIdentifier"
import dayjs from "dayjs"
import { useEffect, useState } from "react"
import BookingCard from "./components/bookingCard"
import FilterModal from "./components/filterModal"
import SyncDetailModal from "./components/syncDetailModal"
const { align } = AppConsts
const LandSoftSyncStatus = getOptionsFromEnum(
  LandSoftSyncStatusEnum,
  "SYNC_STATUS"
)
const PaymentStatus = getOptionsFromEnum(
  BookingPaymentStatusEnum,
  "PAYMENT_STATUS"
)
const BookingFilterTimeType = getOptionsFromEnum(
  BookingFilterTimeTypeEnum,
  "TIME_TYPE"
)
interface IProps {
  bookingStore: BookingStore
  appDataStore: AppDataStore
  importStore: ImportStore
  sessionStore: SessionStore
  tabKey?: any
  tabSelected?: any
}

const Bookings = inject(
  Stores.BookingStore,
  Stores.AppDataStore,
  Stores.ImportStore,
  Stores.SessionStore
)(
  observer((props: IProps) => {
    const {
      bookingStore: { tableData, isLoading, overviewData },
      appDataStore: { projects, agencyMasters, listBookingStatus, towers },
    } = props
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [modalExportVisible, setModalExportVisible] = useState(false)
    const isMobile = useIsMobile()
    const [modalImportVisible, setModalImportVisible] = useState(false)
    const [filters, setFilters] = useState<any>({
      isActive: true,
      isViewFull: false,
      isProcessList: false,
    })

    const filtersRef = React.useRef(filters)

    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)
    const [modalSyncVisible, setModalSyncVisible] = useState(false)
    const [modalFilterVisible, setModalFilterVisible] = useState(false)
    const [syncId, setSyncId] = useState<any>(undefined)
    const [isSync, setIsSync] = useState<boolean>(false)
    const [listProject, setListProject] = useState<any>(projects)
    const [listTower, setListTower] = useState<any>(towers)

    useEffect(() => {
      filtersRef.current = filters
    }, [filters])

    const params = new URLSearchParams(window.location.search)
    const newId = params.get("id")
    const newOpen = params.get("open")
    useEffect(() => {
      const handler = () => {
        if (newId && newOpen === "true") {
          setEntityId(newId)
          setModalVisible(true)
        }
      }

      window.addEventListener("popstate", handler)
      handler() // chạy ngay lần đầu

      return () => window.removeEventListener("popstate", handler)
    }, [newId, newOpen])

    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
        getAll()
        checkParamValue()
      }
    }, [props.tabSelected, filters, maxResultCount, skipCount])
    const getAll = async (loading: boolean = true) => {
      await Promise.all([
        props.bookingStore.getOverview(),

        props.bookingStore.getAll({
          ...filtersRef.current,
          maxResultCount,
          skipCount,
          loading,
        }),
      ])
    }

    const checkFilter = (key: string, value: any) => {
      switch (key) {
        case "township":
          if (value) {
            const newProject = projects.filter((project) =>
              project.townshipId ? project.townshipId === value : project
            )
            setListProject(newProject)
            setListTower([])
            setFilters((prevFilters) => {
              const updatedFilters = {
                ...prevFilters,
                projectId: undefined,
                towerId: undefined,
              }
              return updatedFilters
            })
          } else {
            if (filters?.projectId) {
              const newTower = towers.filter(
                (tower) => tower.projectId === filters.projectId
              )
              setListTower(newTower)
            } else {
              setListProject(projects)
              setListTower(towers)
            }
          }
          break
        case "project":
          if (value) {
            const newTower = towers.filter((tower) =>
              tower.projectId ? tower.projectId === value : tower
            )
            setListTower(newTower)
            setFilters((prevFilters) => {
              const updatedFilters = { ...prevFilters, towerId: undefined }
              return updatedFilters
            })
          } else {
            setListTower([])
          }

          break
        // case "tower":
        //   setListTower(value)
        //   break
        default:
          break
      }
    }

    useSignalREvent(
      SignalRNotificationEnum.ReceiveBookingsStatusUpdate,
      "event.ReceiveBookingsStatusUpdate",
      (dataListen: any) => {
        const dataTable = props.bookingStore.tableData

        if (dataTable?.items && Array.isArray(dataListen)) {
          // Tạo map để tra cứu nhanh theo bookingId
          const updateMap = new Map(
            dataListen.map((item) => [
              item.bookingId,
              {
                statusId: item.statusId,
                willExpiredIn: item.willExpiredIn,
                order: item.order,
              },
            ])
          )
          // Cập nhật statusId và willExpired cho các items có bookingId trong dataListen
          const updatedItems = dataTable.items?.map((item) => {
            if (updateMap.has(item.id)) {
              const updateData = updateMap.get(item.id)
              if (updateData) {
                return {
                  ...item,
                  statusId: updateData.statusId,
                  willExpiredIn: updateData.willExpiredIn,
                  order: updateData.order,
                }
              }
            }
            return item
          })

          // Cập nhật lại dataTable với items đã được cập nhật
          const updatedDataTable = {
            ...dataTable,
            items: updatedItems,
          }

          props.bookingStore.updateTableData(updatedDataTable)
        }
      }
    )

    useAbpEvent(
      "abp.notifications.received", // signalrEvent
      "abp.notifications.received", // abpEvent (dùng cùng tên cũng được)
      (userNotification) => {
        const notificationName =
          userNotification?.notification?.notificationName
        // Lấy tất cả giá trị của SignalIgnoreNotificationSiteBooking
        const itemsNotifications = Object.values(
          SignalIgnoreNotificationSiteSurvey
        )
        if (!itemsNotifications.includes(notificationName)) {
          getAll(false)
        }
      }
    )
    const exportExcel = () => {
      setModalExportVisible(true)
    }
    const handleExport = async (data) => {
      props.importStore.exportBooking(filters, data)
    }

    const checkParamValue = async () => {
      const params: any = getParamValue(window.location.search)
      if (params?.isOpen === "true") {
        const bookingId = await props.bookingStore.getBookingIdByUniqueId(
          params?.uniqueId
        )
        setEntityId(bookingId)
        setModalVisible(true)
      } else {
        setEntityId(undefined)
      }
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

    const gotoSyncDetail = async (id, isSync = false) => {
      if (isSync) {
        setIsSync(true)
      } else {
        setIsSync(false)
      }
      if (id) {
        setSyncId(id)
      } else {
        setSyncId(undefined)
      }
      setModalSyncVisible(true)
    }
    const gotoDetail = async (id?) => {
      if (id) {
        setEntityId(id)
        setModalVisible(true)
      } else {
        setEntityId(undefined)
        setModalVisible(true)
      }
    }

    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }
    const canSync = isGranted(appPermissions.booking.syncLandSoft)

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }

    const userInfo = JSON.parse(abp.utils.getCookieValue("userInfo"))
    const isAdminStaff = userInfo?.ouCode === AccountTypeEnum.STAFF

    const renderTimeCountdown = (data) => {
      let comp = <></>
      if (isAdminStaff) {
        switch (data?.statusId) {
          case BookingStatusEnum.UPDATED_DEPOSITED_UNC:
          case BookingStatusEnum.UPDATED_PURCHASE_UNC:
          case BookingStatusEnum.UPDATED_DEPOSIT_SLIP:
            comp = (
              <div
                title={L("BOOKING_DETAIL_APPROVAL_TIME_REMAINING")}
                className="flex gap-1 text-blue"
              >
                <HourglassOutlined />
                <RenderCountDownByMinute
                  expiryDate={data?.willAdminApprovalExpiredIn}
                />
              </div>
            )
            break
          case BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC:
          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC:
          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP:
            comp = (
              <div
                title={L("BOOKING_DETAIL_SUBMIT_TIME_REMAINING")}
                className="flex gap-1 text-purple"
              >
                <HourglassOutlined />
                <RenderCountDownByMinute expiryDate={data?.willExpiredIn} />
              </div>
            )
            break
          case BookingStatusEnum.PENDING:
            comp = (
              <div className="flex gap-1 ">
                {L("BOOKING_DETAIL_PRIORITY")}:{" "}
                <Badge showZero count={data?.order} />
              </div>
            )

          default:
            comp = <></>
            break
        }
      } else {
        switch (data?.statusId) {
          case BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC:
          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC:
          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP:
            comp = (
              <div
                title={L("BOOKING_DETAIL_SUBMIT_TIME_REMAINING")}
                className="flex gap-1 text-purple"
              >
                <HourglassOutlined />
                <RenderCountDownByMinute expiryDate={data?.willExpiredIn} />
              </div>
            )
            break
          case BookingStatusEnum.EXPIRED:
          case BookingStatusEnum.CANCELLED:
          case BookingStatusEnum.CANCEL_REQUEST:
          case BookingStatusEnum.APPROVED_DEPOSIT_SLIP:
            comp = <></>
            break
          default:
            comp = (
              <div className="flex gap-1 ">
                {L("BOOKING_DETAIL_PRIORITY")}:{" "}
                <Badge showZero count={data?.order} />
              </div>
            )
            break
        }
      }
      return <div className="text-semi-bold">{comp}</div>
    }
    const columns = gettColumns(
      {
        title: L("BOOKING_LIST_BOOKING_INFO"),
        dataIndex: "info",
        key: "info",
        fixed: "left",
        ellipsis: false,
        render: (info: string, item: any) => (
          <div className="action-column flex space-between gap-4">
            <div style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
              <a onClick={() => gotoDetail(item.id)}>
                <div className="flex column">
                  <strong style={{ color: "#2f80ed" }}>
                    {L("BOOKING_LIST_BOOKING_ID")}: {item?.id}
                  </strong>
                  <span
                    className="color-text"
                    title={L("BOOKING_LIST_BOOKING_DATE")}
                  >
                    <CalendarOutlined /> {renderDateTime(item?.creationTime)}
                  </span>
                  <div
                    className="color-text"
                    title={L("BOOKING_LIST_BOOKING_EXPIRIED")}
                  >
                    {renderTimeCountdown(item)}
                  </div>
                </div>
              </a>
            </div>
          </div>
        ),
      },
      isAdminStaff && {
        title: L("BOOKING_LIST_SYNC_STATUS"),
        dataIndex: "syncStatus",
        key: "syncStatus",
        align: align.center,
        ellipsis: true,
        // fixed: "right",
        render: (status, record) => {
          const value = LandSoftSyncStatus?.find(
            (item) => item?.value === status
          )

          const statusObj = {
            [LandSoftSyncStatusEnum.NotSetUp]: {
              color: "#6F849F",
              backgroundColor: "#F2F4F8",
              canSync: false,
            },
            [LandSoftSyncStatusEnum.ReadyToSync]: {
              color: "#6F849F",
              backgroundColor: "#F2F4F8",
              canSync: true,
            },
            [LandSoftSyncStatusEnum.Synced]: {
              color: "#1E854A",
              backgroundColor: "#E6F9EE",
              canSync: false,
            },
            [LandSoftSyncStatusEnum.SyncedFail]: {
              color: "#EB5757",
              backgroundColor: "#FCE4E4",
              canSync: true,
            },
          }[value?.id ?? LandSoftSyncStatusEnum.NotSetUp]
          return (
            <div className="flex right-content center-items gap-2">
              <div
                onClick={() => gotoSyncDetail(record?.id)}
                className="pointer"
              >
                <StatusTag
                  value={value?.label}
                  color={statusObj?.color}
                  backgroundColor={statusObj?.backgroundColor}
                />
              </div>
              {
                <Button
                  type="text"
                  style={{
                    visibility:
                      canSync && statusObj?.canSync ? "visible" : "hidden",
                  }}
                  className="text-primary"
                  onClick={() => gotoSyncDetail(record?.id, true)}
                  icon={<SyncOutlined />}
                />
              }
            </div>
          )
        },
      },
      listBookingStatus
    )

    const renderFilterComponent = () => (
      <Row gutter={[8, 8]}>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("BOOKING_FILTER_BOOKING_STATUS")}
            value={filters.statusId}
            onChange={(value) => handleFilterChange({ statusId: value })}
            options={listBookingStatus}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("BOOKING_FILTER_PAYMENT_STATUS")}
            value={filters.paymentStatus}
            onChange={(value) => handleFilterChange({ paymentStatus: value })}
            options={PaymentStatus}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("BOOKING_FILTER_PROJECT")}
            value={filters.projectId}
            onChange={(value) => {
              handleFilterChange({ projectId: value })
              checkFilter("project", value)
            }}
            options={listProject}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("TOWER")}
            onChange={(value) => {
              handleFilterChange({ towerId: value })
            }}
            // selectProps={{ mode: "multiple" }}
            options={listTower.map((tower) => ({
              label: `${tower?.project?.projectName} - ${tower?.name}`,
              value: tower.id,
            }))}
            value={filters?.towerId}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("BOOKING_FILTER_AGENCY_MASTER")}
            value={filters.agencyMasterId}
            onChange={(value) => handleFilterChange({ agencyMasterId: value })}
            options={agencyMasters}
          />
        </Col>
        <Col sm={{ span: 6, offset: 0 }}>
          <FilterRangePicker
            allowClear={true}
            onChange={(value) =>
              handleFilterChange({
                fromTimeValue: value
                  ? dayjs(value[0]).endOf("days").toJSON()
                  : undefined,
                toTimeValue: value
                  ? dayjs(value[1]).endOf("days").toJSON()
                  : undefined,
              })
            }
            value={
              filters?.fromTimeValue && filters?.toTimeValue
                ? [dayjs(filters?.fromTimeValue), dayjs(filters?.toTimeValue)]
                : []
            }
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("BOOKING_KS_FILTER_TIME_TYPE")}
            value={filters.timeType}
            onChange={(value) => handleFilterChange({ timeType: value })}
            options={BookingFilterTimeType}
          />
        </Col>
      </Row>
    )

    return (
      <>
        {isMobile ? (
          <DataTable
            actionComponent={
              <Button
                className="button-primary"
                icon={<FilterFilled />}
                onClick={() => setModalFilterVisible(true)}
                title={L("FILTER")}
              />
            }
            // onCreate={isAdminStaff ? () => gotoDetail() : undefined}
            onRefresh={getAll}
            handleSearch={(val) => handleFilterChange(val)}
            searchPlaceholder={"FILTER_KEYWORD_BOOKING"}
            pagination={{
              pageSize: maxResultCount,
              total: tableData?.totalCount ?? 0,
              onChange: handleTableChange,
            }}
            tableLineStyle={{ backgroundColor: "#F2F4F8" }}
          >
            {tableData?.items?.length > 0 ? (
              <Spin spinning={isLoading} className="w-100">
                <Row gutter={[8, 8]} className="overflow-auto p-1">
                  {tableData?.items?.map((item) => (
                    <Col key={item.id} span={24}>
                      <BookingCard
                        data={item}
                        onClick={() => gotoDetail(item.id)}
                        listBookingStatus={listBookingStatus}
                      />
                    </Col>
                  ))}
                </Row>
              </Spin>
            ) : (
              <Empty />
            )}
          </DataTable>
        ) : (
          <DataTable
            filterComponent={renderFilterComponent()}
            exportExcel={exportExcel}
            actionComponent={
              isGranted(appPermissions.booking.import) ? (
                <Button
                  className="button-primary"
                  icon={<DownloadOutlined />}
                  onClick={() => setModalImportVisible(true)}
                  title={L("IMPORT")}
                />
              ) : (
                <></>
              )
            }
            filterBeforeSearchComponent={
              <div className="flex gap-2 mr-1">
                {isGranted(appPermissions.booking.viewFull) && (
                  <>
                    <span>{L("VIEW_FULL_DATA")}</span>
                    <Switch
                      value={filters.isViewFull}
                      onChange={(value) =>
                        handleFilterChange({ isViewFull: value })
                      }
                    />
                  </>
                )}
                <span>
                  {L(
                    "HAS_{0}_BOOKING_NEED_HANDLE",
                    overviewData?.totalInProcessList ?? 0
                  )}
                </span>
                <Switch
                  value={filters.isProcessList}
                  onChange={(value) =>
                    handleFilterChange({ isProcessList: value })
                  }
                />
              </div>
            }
            filterMasterModule={ModuleEnum.BOOKING}
            // onCreate={isAdminStaff ? () => gotoDetail() : undefined}
            onRefresh={getAll}
            handleSearch={(val) => handleFilterChange(val)}
            searchPlaceholder={"FILTER_KEYWORD_BOOKING"}
            pagination={{
              pageSize: maxResultCount,
              total: tableData?.totalCount ?? 0,
              onChange: handleTableChange,
            }}
          >
            <Table
              size="middle"
              rowKey={(record) => record?.id}
              columns={columns}
              rowSelection={rowSelection}
              dataSource={tableData?.items ?? []}
              loading={isLoading}
              pagination={false}
              scroll={{
                x: "max-content",
                scrollToFirstRowOnChange: true,
              }}
            />
          </DataTable>
        )}
        <DetailModal
          id={entityId ? entityId : newId}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
            const url = new URL(window.location.href)
            url.searchParams.delete("open")
            url.searchParams.delete("id")
            // nếu muốn xoá tab luôn thì:
            url.searchParams.delete("tab")

            window.history.replaceState(
              {},
              "",
              url.pathname + (url.search ? "" + url.search : "")
            )
          }}
          onOk={() => {
            getAll()
          }}
        />
        <SyncDetailModal
          id={syncId}
          isSync={isSync}
          visible={modalSyncVisible}
          onCancel={() => {
            setIsSync(false)
            setModalSyncVisible(false)
          }}
          onOk={() => {
            getAll()
          }}
        />
        <ExportCofiguration
          moduleId={ModuleEnum.BOOKING}
          visible={modalExportVisible}
          onCancel={() => setModalExportVisible(false)}
          onOk={handleExport}
        />
        <FilterModal
          visible={modalFilterVisible}
          filters={filters}
          onCancel={() => setModalFilterVisible(false)}
          onOk={(filters) => {
            handleFilterChange(filters)
          }}
        />

        <ImportDataExcel
          moduleId={ModuleEnum.BOOKING}
          visible={modalImportVisible}
          onCancel={() => setModalImportVisible(false)}
        />
      </>
    )
  })
)
export default withRouter(Bookings)
