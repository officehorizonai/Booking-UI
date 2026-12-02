import { isGrantedAny, L } from "@lib/abpUtility"
import { Tabs } from "antd"
import { inject, observer } from "mobx-react"
import React, { useState } from "react"
import TradingFloor from "./tradingFloor"
import BussinessTarget from "./bussinessTarget"
import Staff from "./staff"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import TownShipStore from "@stores/master-data/townShipStore"
import { appPermissions } from "@lib/appconst"

interface IProps {
  appDataStore: AppDataStore
  townShipStore: TownShipStore
}

const tabKeys = {
  staff: "TAB_STAFF",
  floor: "TAB_TRADING_FLOOR",
  customer: "TAB_ALLOCATED_CUSTOMER",
  bussiness: "TAB_BUSSINESS_TARGET",
}

const FloorStaff: React.FC<IProps> = inject(
  Stores.TownShipStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(
      isGrantedAny(appPermissions.agencyMaster.read)
        ? tabKeys.floor
        : tabKeys.staff
    )

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    return (
      <div className="container-element">
        <Tabs
          activeKey={tabActiveKey}
          className="custom-tabs"
          onTabClick={changeTab}
        >
          {isGrantedAny(appPermissions.agencyMaster.read) && (
            <Tabs.TabPane tab={L(tabKeys.floor)} key={tabKeys.floor}>
              <TradingFloor tabKey={tabKeys.floor} tabSelected={tabActiveKey} />
            </Tabs.TabPane>
          )}
          <Tabs.TabPane tab={L(tabKeys.staff)} key={tabKeys.staff}>
            <Staff tabKey={tabKeys.staff} tabSelected={tabActiveKey} />
          </Tabs.TabPane>

          {/* <Tabs.TabPane tab={L(tabKeys.customer)} key={tabKeys.customer}>
            <AllocatedCustomer
              tabKey={tabKeys.customer}
              tabSelected={tabActiveKey}
            />
          </Tabs.TabPane> */}
          <Tabs.TabPane tab={L(tabKeys.bussiness)} key={tabKeys.bussiness}>
            <BussinessTarget
              tabKey={tabKeys.bussiness}
              tabSelected={tabActiveKey}
            />
          </Tabs.TabPane>
        </Tabs>
      </div>
    )
  })
)

export default FloorStaff
