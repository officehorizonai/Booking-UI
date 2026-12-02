import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import BookingReports from "./bookingReports"
import { appPermissions } from "@lib/appconst"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  booking: "REPORTS_TAB_BOOKING",
}

const ReportsManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.booking)

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    return (
      <>
        <div className="w-100 h-100">
          <Tabs
            // className="custom-tabs"
            activeKey={tabActiveKey}
            onTabClick={changeTab}
          >
            {isGranted(appPermissions.report.booking) && (
              <Tabs.TabPane tab={L(tabKeys.booking)} key={tabKeys.booking}>
                <BookingReports
                  tabKey={tabKeys.booking}
                  tabSelected={tabActiveKey}
                />
              </Tabs.TabPane>
            )}
          </Tabs>
        </div>
      </>
    )
  })
)

export default ReportsManagement
