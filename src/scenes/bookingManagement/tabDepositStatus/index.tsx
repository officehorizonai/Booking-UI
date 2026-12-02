import { Button, Col, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import * as React from "react"
import { useEffect, useState } from "react"
// import FileUploadWrap from "@components/FileUpload/FileUploadCRM";
import {
  CheckCircleOutlined,
  EyeOutlined,
  RollbackOutlined,
  UnlockOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import ModalReviewDocument from "@components/UploadMultipleDocument/modalReviewDocument"
import { L } from "@lib/abpUtility"
import { BookingReservationStatusEnum, getOptionsFromEnum } from "@lib/enum"
import AppDataStore from "@stores/appDataStore"
import BookingReservationStore from "@stores/booking/bookingReservationStore"
import Stores from "@stores/storeIdentifier"
import gettColumns from "./components/columns"
import DepositStatusOverview from "./components/depositStatusOverview"
import UpdateDepositStatusModal from "./components/updateDepositStatusModal"

export interface IProps {
  bookingReservationStore: BookingReservationStore
  appDataStore: AppDataStore
  tabKey?: any
  tabSelected?: any
}

const reservationOption = getOptionsFromEnum(
  BookingReservationStatusEnum,
  "RESERVATION_STATUS"
)

const TabDepositStatus: React.FC<IProps> = inject(
  Stores.BookingReservationStore,
  Stores.AppDataStore
)(
  observer(({ tabSelected, bookingReservationStore, ...props }) => {
    const [filters, setFilters] = useState<any>({})
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [modalVisible, setModalVisible] = useState(false)
    const [modalDocumentVisible, setModalDocumentVisible] = useState(false)
    const [detailData, setDetailData] = useState<any>(undefined)
    const [nextStatus, setNextStatus] = useState<any>(undefined)
    useEffect(() => {
      if (tabSelected === props.tabKey) {
        getAll()
      }
    }, [tabSelected, filters, maxResultCount, skipCount])

    const getAll = async () => {
      await bookingReservationStore.getAll({
        maxResultCount,
        skipCount,
        ...filters,
      })
      await bookingReservationStore.getOverview({
        maxResultCount,
        skipCount,
        ...filters,
      })
    }

    const updateStatus = async (cb?) => {
      await bookingReservationStore
        .updateStatus({
          id: detailData?.id,
          status: nextStatus,
        })
        .then(async () => {
          getAll()
          if (cb) await cb()
        })
    }
    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })
    }
    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const {
      appDataStore: {
        carts,
        townships,
        projects,
        agencyMasters,
        listEmployee,
        towers,
        listBookingStatus,
      },
    } = props
    const renderFilterComponent = () => (
      <Row gutter={[8, 8]}>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("DEPOSIT_FILTER_CART")}
            onChange={(value) => handleFilterChange({ cartIds: value })}
            selectProps={{ mode: "multiple" }}
            options={carts ?? []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("DEPOSIT_FILTER_TOWNSHIP")}
            onChange={(value) => handleFilterChange({ townshipIds: value })}
            selectProps={{ mode: "multiple" }}
            options={townships ?? []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("DEPOSIT_FILTER_PROJECT")}
            onChange={(value) => handleFilterChange({ projectIds: value })}
            selectProps={{ mode: "multiple" }}
            options={
              filters?.townshipIds?.length > 0
                ? projects?.filter((project) =>
                    filters?.townshipIds?.includes(project?.townshipId)
                  )
                : projects
            }
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("DEPOSIT_FILTER_TOWER")}
            onChange={(value) => handleFilterChange({ towerIds: value })}
            selectProps={{ mode: "multiple" }}
            options={
              filters?.projectIds?.length > 0
                ? towers?.filter((tower) =>
                    filters?.projectIds?.includes(tower?.projectId)
                  )
                : towers
            }
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("DEPOSIT_FILTER_AGENCY_MASTER")}
            onChange={(value) => handleFilterChange({ agencyMasterIds: value })}
            selectProps={{ mode: "multiple" }}
            options={agencyMasters ?? []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("DEPOSIT_FILTER_STAFF")}
            onChange={(value) => handleFilterChange({ staffIds: value })}
            selectProps={{ mode: "multiple" }}
            options={listEmployee ?? []}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("DEPOSIT_FILTER_BOOKING_STATUS")}
            onChange={(value) =>
              handleFilterChange({ bookingStatusIds: value })
            }
            selectProps={{ mode: "multiple" }}
            options={listBookingStatus}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("DEPOSIT_FILTER_RESERVATION_STATUS")}
            onChange={(value) => handleFilterChange({ statuses: value })}
            selectProps={{ mode: "multiple" }}
            options={reservationOption}
          />
        </Col>
      </Row>
    )

    const columns = gettColumns(
      {
        title: L(""),
        dataIndex: "action",
        key: "action",
        fixed: "left",
        render: (_, record) => {
          let icon = <></>
          let nStatus: any = undefined
          switch (record?.status) {
            case BookingReservationStatusEnum.WAITING_FOR_REFUND_CONFIRMATION:
              icon = <RollbackOutlined className="color-blue text-size-24" />
              nStatus = BookingReservationStatusEnum.REFUNDED
              break
            case BookingReservationStatusEnum.EXPIRED:
              icon = <UnlockOutlined className="text-size-24" />
              nStatus =
                BookingReservationStatusEnum.WAITING_FOR_PAY_CONFIRMATION
              break
            case BookingReservationStatusEnum.WAITING_FOR_PAY_CONFIRMATION:
              icon = (
                <CheckCircleOutlined className="color-success text-size-24" />
              )
              nStatus = BookingReservationStatusEnum.PAID
              break
            default:
              icon = <></>
              nStatus = undefined
              break
          }

          return (
            <>
              {nStatus && (
                <Button
                  onClick={() => {
                    setDetailData(record)
                    setNextStatus(nStatus)
                    setModalVisible(true)
                  }}
                  type="text"
                  className="mx-2"
                  icon={icon}
                />
              )}
            </>
          )
        },
      },
      {
        title: L("BOOKING_DEPOSIT_FILES"),
        dataIndex: "files",
        key: "files",
        with: 120,
        render: (_, record) => (
          <>
            <Button
              onClick={() => {
                setDetailData(record)
                setModalDocumentVisible(true)
              }}
              type="link"
              icon={<EyeOutlined />}
            />
          </>
        ),
      },
      listBookingStatus
    )

    const { tableData, overViewData, isLoading } = bookingReservationStore
    return (
      <>
        <DataTable
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"DEPOSIT_FILTER_KEYWORD"}
          filterComponent={renderFilterComponent()}
          overviewComponent={<DepositStatusOverview data={overViewData} />}
          pagination={{
            pageSize: maxResultCount,
            total: tableData.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            loading={isLoading}
            rowKey="id"
            columns={columns}
            pagination={false}
            dataSource={tableData?.items ?? []}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />{" "}
        </DataTable>
        <UpdateDepositStatusModal
          detailData={detailData}
          nextStatus={nextStatus}
          visible={modalVisible}
          onCancel={() => setModalVisible(false)}
          onOk={async (cb) => {
            await updateStatus(cb)
          }}
        />

        <ModalReviewDocument
          visible={modalDocumentVisible}
          onCancel={() => setModalDocumentVisible(false)}
          uniqueId={detailData?.uniqueId}
        />
      </>
    )
  })
)

export default withRouter(TabDepositStatus)
