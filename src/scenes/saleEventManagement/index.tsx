import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import SaleEvent from "./saleEvent"
import Invitation from "./invitation"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  tabSaleEvent: "TAB_SALE_EVENT",
  tabInvitation: "TAB_INVITATION",
}

const SaleEventManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabSaleEvent)

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    return (
      <>
        <div className="container-element">
          <Tabs
            activeKey={tabActiveKey}
            className="custom-tabs"
            onTabClick={changeTab}
          >
            <Tabs.TabPane
              tab={L(tabKeys.tabSaleEvent)}
              key={tabKeys.tabSaleEvent}
            >
              <SaleEvent />
            </Tabs.TabPane>
            <Tabs.TabPane
              tab={L(tabKeys.tabInvitation)}
              key={tabKeys.tabInvitation}
            >
              <Invitation />
            </Tabs.TabPane>
          </Tabs>
        </div>
      </>
    )
  })
)

export default SaleEventManagement
