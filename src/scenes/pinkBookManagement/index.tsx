import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import PinkbookBatch from "./pinkbookBatch"
import PinkbookList from "./pinkbookList"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  list: "TAB_PINKBOOK_LIST",
  batch: "TAB_PINKBOOK_PATCH",
  notification: "TAB_PINKBOOK_NOTIFICATION",
}

const CustomerManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.batch)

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
            <Tabs.TabPane tab={L(tabKeys.list)} key={tabKeys.list}>
              <PinkbookList />
            </Tabs.TabPane>
            <Tabs.TabPane tab={L(tabKeys.batch)} key={tabKeys.batch}>
              <PinkbookBatch />
            </Tabs.TabPane>
            <Tabs.TabPane
              tab={L(tabKeys.notification)}
              key={tabKeys.notification}
            ></Tabs.TabPane>
          </Tabs>
        </div>
      </>
    )
  })
)

export default CustomerManagement
