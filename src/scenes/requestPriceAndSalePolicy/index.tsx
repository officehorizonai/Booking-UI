import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import ListRequest from "./listRequest"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  tabList: "REQUEST_PRICE_TAB_LIST",
  tabApproval: "REQUEST_PRICE_TAB_APPROVAL",
}

const RequestPriceAndSalePolicy: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabList)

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
            <Tabs.TabPane tab={L(tabKeys.tabList)} key={tabKeys.tabList}>
              <ListRequest />
            </Tabs.TabPane>

            {/* <Tabs.TabPane
              tab={L(tabKeys.tabApproval)}
              key={tabKeys.tabApproval}
            ></Tabs.TabPane> */}
          </Tabs>
        </div>
      </>
    )
  })
)

export default RequestPriceAndSalePolicy
