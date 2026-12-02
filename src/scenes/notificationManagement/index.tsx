import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import Notification from "./notification"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  notification: "NOTIFICATION_TAB_NOTIFICAITON",
}

const NotificationManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.notification)

    useEffect(() => {}, [])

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
              tab={L(tabKeys.notification)}
              key={tabKeys.notification}
            >
              <Notification
                tabKey={tabKeys.notification}
                tabSelected={tabActiveKey}
              />
            </Tabs.TabPane>
          </Tabs>
        </div>
      </>
    )
  })
)

export default NotificationManagement
