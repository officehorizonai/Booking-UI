import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import AppDataStore from "@stores/appDataStore"
import BookingStore from "@stores/booking/bookingStore"
import { Skeleton } from "antd"
import FloorPlan from "./components/floorPlan"
import { useEffect, useState } from "react"
import DetailBooking from "@scenes/bookingManagement/bookings/components/detail"
import { useSignalREvent } from "@lib/helper"
import {
  SignalRNotificationEnum,
  stackingPlanByEnum,
  UnitStatusInInqueueBookingEnum,
} from "@lib/enum"
import UnitStackingPlanInfoModal from "./components/unitStackingPlanInfoModal"
import bookingService from "@services/booking/bookingService"
import { L } from "@lib/abpUtility"

interface IProps {
  bookingStore: BookingStore
  appDataStore: AppDataStore
  projectId: number
  towerId: number
}

const DataStackingPlan = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>({
      isActive: true,
      projectId: props?.projectId,
      towerId: props.towerId,
    })
    const [modalVisible, setModalVisible] = useState(false)
    const [modalCreateBooking, setModalCreateBooking] = useState(false)
    const [unitId, setUnitId] = useState<any>(undefined)
    const [bookingId, setBookingId] = useState<any>(undefined)
    const [dataFloor, setDataFloor] = useState<any>([])
    const [dataOverView, setDataOverview] = useState<any>(undefined)

    useEffect(() => {
      getAll()
      getStackingPlanOverview()
    }, [props.towerId])

    // event khi booking bị hết hạn
    useSignalREvent(
      SignalRNotificationEnum.ReceiveBookingExpired,
      "event.ReceiveBookingExpired",
      (bookingIds) => {
        if (bookingIds?.length > 0) setFilters((prev) => ({ ...prev }))
      }
    )

    const getAll = async () => {
      const result = await bookingService.getListStackingPlanByTower({
        ...filters,
      })

      setDataFloor(result?.floors)
    }

    const getStackingPlanOverview = async () => {
      const result = await bookingService.getStackingPlanOverview({
        ...filters,
        projectId: props.projectId,
        towerId: props.towerId,
      })

      setDataOverview(result)
    }

    const getDetail = async (unitId) => {
      setUnitId(unitId)
      setModalVisible(true)
    }

    const {
      appDataStore: { unitStatus },
    } = props

    const renderDataOverview = (idStatus) => {
      switch (idStatus) {
        case UnitStatusInInqueueBookingEnum.AVAILABLE:
          return dataOverView?.totalAvailable ?? 0
        case UnitStatusInInqueueBookingEnum.BOOKED:
          return dataOverView?.totalBooked ?? 0
        case UnitStatusInInqueueBookingEnum.DEPOSITED:
          return dataOverView?.totalDeposited ?? 0
        case UnitStatusInInqueueBookingEnum.SOLD:
          return dataOverView?.totalSold ?? 0

        default:
          return 0
      }
    }

    const renderStatusGloss = () => (
      <div className="flex gap-2 mr-1">
        {unitStatus?.map((item, index) => {
          return (
            <div
              key={index}
              className={`status-card booking-status-${item.id}`}
              style={{
                color: item?.color ?? "#000",
                backgroundColor: item?.backgroundColor ?? "#fff",
                borderColor: item?.borderColor ?? "#000",
              }}
            >
              {item?.name} {` (${renderDataOverview(item?.id)})`}
            </div>
          )
        })}
      </div>
    )
    const {
      bookingStore: { isLoading },
    } = props
    return dataFloor?.length > 0 ? (
      <>
        <div className="container-element">
          <DataTable actionComponent={renderStatusGloss()} onRefresh={getAll}>
            <Skeleton loading={isLoading} active>
              <FloorPlan
                type={stackingPlanByEnum.Project}
                data={dataFloor}
                goToDetail={getDetail}
              />
            </Skeleton>
          </DataTable>
          <DetailBooking
            id={bookingId}
            unitId={unitId}
            visible={modalCreateBooking}
            onCancel={() => {
              setModalCreateBooking(false)
            }}
            onOk={() => {
              getAll()
            }}
          />
          <UnitStackingPlanInfoModal
            unitId={unitId}
            type={stackingPlanByEnum.Project}
            visible={modalVisible}
            gotoDetailBooking={(bookingId) => {
              setBookingId(bookingId)
              setModalCreateBooking(true)
            }}
            onCancel={() => setModalVisible(false)}
            onOk={() => {
              setBookingId(undefined)
              setModalCreateBooking(true)
            }}
          />
        </div>
      </>
    ) : (
      <div style={{ textAlign: "center" }}>
        <p>{L("NO_DATA_UNIT")}</p>
      </div>
    )
  })
)
export default withRouter(DataStackingPlan)
