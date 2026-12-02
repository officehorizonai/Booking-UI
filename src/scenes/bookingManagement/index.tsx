import * as React from "react"
import { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import Bookings from "./bookings"
import TabDepositStatus from "./tabDepositStatus"
import { appPermissions } from "@lib/appconst"
import { useIsMobile } from "@lib/helper"
import FloorMapFilter from "./floorMap/FloorMapFilter"
import { useSearchParams } from "react-router-dom"
import BookingHistoryPrint from "./bookingPrint"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  tabBookingManagement: "TAB_BOOKING_MANAGEMENT",
  tabFloorMap: "TAB_FLOOR_MAP",
  depositStatus: "TAB_DEPOSIT_STATUS",
  historyPrintLA: "HISTORY_PRINT_LA",
}

const Clients: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(
      tabKeys.tabBookingManagement
    )
    const isMobile = useIsMobile()

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    const [searchParams] = useSearchParams()

    // Lấy từng param
    const tab = searchParams.get("tab") // "booking"

    React.useEffect(() => {
      // Nếu tab hợp lệ thì set tab active
      if (tab && Object.values(tabKeys).includes(tab.toUpperCase())) {
        setTabActiveKey(tab.toUpperCase())
      }
    }, [tab])



    React.useEffect(() => {
      initMasterData()
    }, [])

    const initMasterData = () => {
      Promise.all([
        props.appDataStore.GetListUnitFacility(),
        props.appDataStore.getListCart(),
        props.appDataStore.getListEmployee(),
      ]).catch(console.error)
    }



    return (
      <>
        <div
          className={`${isMobile ? "p-8 h-100 w-100" : "container-element"}`}
        >
          <Tabs
            activeKey={tabActiveKey}
            className={`${isMobile ? "" : "custom-tabs"}`}
            onTabClick={changeTab}
          >
            <Tabs.TabPane
              tab={L(tabKeys.tabBookingManagement)}
              key={tabKeys.tabBookingManagement}
            >
              <Bookings
                tabSelected={tabActiveKey}
                tabKey={tabKeys.tabBookingManagement}
              />
            </Tabs.TabPane>

            {isGranted(appPermissions.bookingReceipt.page) && !isMobile && (
              <Tabs.TabPane
                tab={L(tabKeys.depositStatus)}
                key={tabKeys.depositStatus}
              >
                <TabDepositStatus
                  tabSelected={tabActiveKey}
                  tabKey={tabKeys.depositStatus}
                />
              </Tabs.TabPane>
            )}

            <Tabs.TabPane
              tab={L(tabKeys.tabFloorMap)}
              key={tabKeys.tabFloorMap}
            >
              <FloorMapFilter
                fromModule="BOOKING"
                tabKey={L(tabKeys.tabFloorMap)}
                tabActive={tabActiveKey}
              />
            </Tabs.TabPane>
            {isGranted(appPermissions.booking.printLA) && (
              <Tabs.TabPane
                tab={L(tabKeys.historyPrintLA)}
                key={tabKeys.historyPrintLA}
              >
                <BookingHistoryPrint
                  tabActiveKey={tabActiveKey}
                  tabKey={tabKeys.historyPrintLA}
                />
              </Tabs.TabPane>
            )}
          </Tabs>
        </div>
      </>
    )
  })
)

export default Clients
