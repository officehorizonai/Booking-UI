import React, { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import { appPermissions } from "@lib/appconst"
import Inquiry from "./inquiry"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  inquiries: "TAB_INQUIRY",
}

const InquiryManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ appDataStore }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.inquiries)

    useEffect(() => {
      const fetchData = async () => {
        await Promise.all([appDataStore.GetListUnitFacility(), appDataStore.getListProject()])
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
          {isGranted(appPermissions.inquiry.page) && (
            <Tabs.TabPane tab={L(tabKeys.inquiries)} key={tabKeys.inquiries}>
              <Inquiry />
            </Tabs.TabPane>
          )}
        </Tabs>
      </div>
    )
  })
)
export default InquiryManagement
