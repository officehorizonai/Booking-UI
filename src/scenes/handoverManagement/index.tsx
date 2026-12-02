import React, { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import HandoverPlan from "./handoverPlan"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  handoverPlan: "TAB_HANDOVER_PLAN",
  handoverReservation: "TAB_HANDOVER_RESERVATION",
}

const HandoverManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ appDataStore }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.handoverPlan)

    useEffect(() => {
      const fetchData = async () => {
        await Promise.all([])
      }
      fetchData()
    }, [])

    const changeTab = (tabKey) => {
      setTabActiveKey(tabKey)
    }

    return (
      <div className="container-element">
        <Tabs
          activeKey={tabActiveKey}
          className="custom-tabs"
          onTabClick={changeTab}
        >
          <Tabs.TabPane
            tab={L(tabKeys.handoverPlan)}
            key={tabKeys.handoverPlan}
          >
            <HandoverPlan />
          </Tabs.TabPane>
        </Tabs>
      </div>
    )
  })
)
export default HandoverManagement
