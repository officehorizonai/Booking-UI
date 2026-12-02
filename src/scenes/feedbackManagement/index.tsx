import React, { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import Feedback from "./feedback"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  feedback: "TAB_FEEDBACK",
  feedbackConfig: "TAB_FEEDBACK_CONFIG",
}

const FeedbackManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ appDataStore }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.feedback)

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
          <Tabs.TabPane tab={L(tabKeys.feedback)} key={tabKeys.feedback}>
            <Feedback />
          </Tabs.TabPane>
        </Tabs>
      </div>
    )
  })
)
export default FeedbackManagement
