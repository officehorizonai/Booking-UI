import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import AppDataStore from "@stores/appDataStore"
import BookingStore from "@stores/booking/bookingStore"
import UnitCard from "./unitCard"
import "./floorLayout.less"
import { Empty } from "antd"
import { useEffect, useState } from "react"
import { useSignalREvent } from "@lib/helper"
import { SignalRNotificationEnum, stackingPlanByEnum } from "@lib/enum"
interface IProps {
  bookingStore: BookingStore
  appDataStore: AppDataStore
  data: any
  goToDetail: (unitId) => void
  type: stackingPlanByEnum
}

const StackingPlan = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer(({ data, goToDetail, type, ...props }: IProps) => {
    const [floorData, setFloorData] = useState<any>(data)

    useEffect(() => {
      setFloorData(data)
    }, [data])

    const {
      appDataStore: { unitStatus },
    } = props
    // event khi unit được booking hoặc có booking bị handle cancel
    useSignalREvent(
      SignalRNotificationEnum.ReceiveBookingUnitUpdate,
      "event.receivedBookingUnitUpdate",
      (updatedUnit) => {
        setFloorData((prev) =>
          prev.map((floor) => ({
            ...floor,
            units: floor.units.map((unit) =>
              unit.id === updatedUnit.id
                ? {
                    ...unit,
                    statusId: updatedUnit.statusId,
                    totalCart:
                      type === stackingPlanByEnum.Cart
                        ? updatedUnit.totalBookingInCart
                        : updatedUnit.totalBooking,
                  }
                : unit
            ),
          }))
        )
      }
    )
    // event khi booking được approval
    useSignalREvent(
      SignalRNotificationEnum.ReceiveBookingApproved,
      "event.ReceiveBookingApproved",
      (data) => {
        if (!data?.unit?.id) return
        setFloorData((prev) =>
          prev.map((floor) => ({
            ...floor,
            units: floor.units.map((unit) =>
              unit?.id === data?.unit?.id
                ? {
                    ...unit,
                    statusId: data?.unit?.statusId,
                  }
                : unit
            ),
          }))
        )
      }
    )

    // event khi booking được thay giá
    useSignalREvent(
      SignalRNotificationEnum.ReceiveUnitPricingChange,
      "event.ReceiveUnitPricingChange",
      (units) => {
        if (units?.length > 0) {
          setFloorData((prev) =>
            prev.map((floor) => ({
              ...floor,
              units: floor.units.map((unit) => {
                const updated = units.find((u) => u.unitId === unit.id)
                return updated ? { ...unit, price: updated.price } : unit
              }),
            }))
          )
        }
      }
    )

    return (
      <div className="floor-layout m-1">
        {floorData.map((floor: any, i: number) => (
          <div key={i} className={`floor`}>
            <div className="floor-name">{floor.floorName}</div>
            <div className="unit-list">
              {floor?.units?.map((unit: any, j: number) => {
                return (
                  <UnitCard
                    unitStatus={unitStatus}
                    key={j}
                    unit={unit}
                    goToDetail={goToDetail}
                  />
                )
              })}
            </div>
          </div>
        ))}
        {floorData.length === 0 && <Empty />}
      </div>
    )
  })
)
export default withRouter(StackingPlan)
