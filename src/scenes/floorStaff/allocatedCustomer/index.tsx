import withRouter from "@components/Layout/Router/withRouter"
import AllocatedCustomerStore from "@stores/floorStaff/allocatedCustomerStore"
import BussinessTargetStore from "@stores/floorStaff/bussinessTargetStore"
import FloorStaffStore from "@stores/floorStaff/floorStaffStore"
import TradingFloorStore from "@stores/floorStaff/tradingFloorStore"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"
import React from "react"

interface IProps {
  floorStaffStore: FloorStaffStore
  tradingFloorStore: TradingFloorStore
  bussinessTargetStore: BussinessTargetStore
  allocatedCustomerStore: AllocatedCustomerStore
  tabKey: any
  tabSelected: any
}
const AllocatedCustomer = inject(
  Stores.FloorStaffStore,
  Stores.TradingFloorStore,
  Stores.BussinessTargetStore,
  Stores.AllocatedCustomerStore
)(
  observer((props: IProps) => {
    return <></>
  })
)

export default withRouter(AllocatedCustomer)
