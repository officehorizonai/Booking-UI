import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import AppDataStore from "@stores/appDataStore"
import BookingStore from "@stores/booking/bookingStore"
import { Col, Row, Skeleton } from "antd"
import { useEffect, useState } from "react"
import DetailBooking from "@scenes/bookingManagement/bookings/components/detail"
import { RenderDateRemaining, useIsMobile, useSignalREvent } from "@lib/helper"
import {
  SignalRNotificationEnum,
  stackingPlanByEnum,
  UnitStatusInInqueueBookingEnum,
} from "@lib/enum"
import FloorPlan from "@scenes/stackingPlan/components/floorPlan"
import UnitStackingPlanInfoModal from "@scenes/stackingPlan/components/unitStackingPlanInfoModal"
import bookingService from "@services/booking/bookingService"
import { L } from "@lib/abpUtility"

interface IProps {
  bookingStore: BookingStore
  appDataStore: AppDataStore
  cartId: any
  towerId: number
  towerName: string
  tabKey: string
  tabActive: string
}

const FloorMapData = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const {
      appDataStore: { carts },
    } = props
    const [filters, setFilters] = useState({
      isActive: true,
    })
    const [modalVisible, setModalVisible] = useState(false)
    const [modalCreateBooking, setModalCreateBooking] = useState(false)
    const [unitId, setUnitId] = useState<any>(undefined)
    const [bookingId, setBookingId] = useState<any>(undefined)
    const [endBooking, setEndBooking] = useState<any>(undefined)
    const [dataFloor, setDataFloor] = useState<any>([])
    const [dataOverView, setDataOverview] = useState<any>(undefined)
    const isMobile = useIsMobile()

    const getAll = async () => {
      const result = await bookingService.getListBookingForInqueue({
        ...filters,
        cartId: props.cartId,
        towerId: props.towerId,
      })
      setDataFloor(result?.floors)
    }

    const getStackingPlanOverview = async () => {
      const result = await bookingService.getStackingPlanOverview({
        ...filters,
        cartId: props.cartId,
        towerId: props.towerId,
      })

      setDataOverview(result)
    }

    useEffect(() => {
      if (props.tabActive === props.tabActive) {
        getAll()
        getStackingPlanOverview()
      }
    }, [props.tabActive, props.tabKey, props.cartId])

    useEffect(() => {
      if (props?.cartId) {
        setEndBooking(
          carts.find((cart) => cart.id === props.cartId)?.endBooking
        )
      } else {
        setEndBooking(undefined)
      }
    }, [props?.cartId])
    // event khi unit trong cart bị thay đổi
    useSignalREvent(
      SignalRNotificationEnum.ReceiveUpdateCartProduct,
      "event.ReceiveUpdateCartProduct",
      (data) => {
        // nếu mảng unit thay đổi > 0 và đang filter theo cartId thì getAll
        if (data?.unitIds?.length > 0 && data?.cartId === props?.cartId) {
          setFilters((prev) => ({ ...prev }))
        }
      }
    )

    // event khi booking bị hết hạn
    useSignalREvent(
      SignalRNotificationEnum.ReceiveBookingExpired,
      "event.ReceiveBookingExpired",
      (bookingIds: any) => {
        if (bookingIds?.length > 0) setFilters((prev) => ({ ...prev }))
      }
    )

    useEffect(() => {
      handleFilterChange({ cartId: props.cartId ?? carts[0]?.id })
    }, [props.cartId])

    const getDetail = async (unitId) => {
      setUnitId(unitId)
      setModalVisible(true)
    }

    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })
    }
    const renderFilterComponent = () => (
      <Row gutter={[8, 8]}>
        <Col sm={{ span: 12 }}></Col>
        <Col sm={{ span: 12 }} className="flex center-items right-content pr-4">
          <div className="card-remainin g" style={{ visibility: "hidden" }}>
            {/* để ẩn đi do bây giờ chia nhiều tháp nên đưa ra chỗ filter giỏ hàng */}
            {endBooking && <RenderDateRemaining expiryDate={endBooking} />}
          </div>
        </Col>
      </Row>
    )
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
        case UnitStatusInInqueueBookingEnum.PROCESSING:
          return dataOverView?.totalProcessing ?? 0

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
                fontSize: isMobile ? 12 : 14,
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
        <DataTable
          actionComponent={isMobile ? null : renderStatusGloss()}
          filterComponent={isMobile ? renderStatusGloss() : null}
          multiActionComponent={renderFilterComponent()}
          onRefresh={() => {
            getAll()
            getStackingPlanOverview()
          }}
        >
          <Skeleton loading={isLoading} active>
            <FloorPlan
              type={stackingPlanByEnum.Cart}
              data={dataFloor}
              goToDetail={getDetail}
            />
          </Skeleton>
        </DataTable>
        <DetailBooking
          id={bookingId}
          unitId={unitId}
          cartId={props?.cartId}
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
          cartId={props?.cartId}
          type={stackingPlanByEnum.Cart}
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
      </>
    ) : (
      <div style={{ textAlign: "center" }}>
        <p>{L("NO_DATA_UNIT")}</p>
      </div>
    )
  })
)
export default withRouter(FloorMapData)
