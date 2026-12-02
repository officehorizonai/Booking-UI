import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Customers from "./customer"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  tabCustomer: "TAB_CUSTOMER",
  tabChangeInformation: "TAB_CHANGE_INFORMATION",
  tabApprovalChangeIformation: "TAB_APPROVAL_CHANGE_INFORMATION",
}

const CustomerManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabCustomer)

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }
    useEffect(() => {
      initMasterData()
    }, [])

    const initMasterData = () => {
      Promise.all([
        props.appDataStore.GetListUnitFacility(),
      ]).catch(console.error)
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
              tab={L(tabKeys.tabCustomer)}
              key={tabKeys.tabCustomer}
            >
              <Customers
                tabKey={tabKeys.tabCustomer}
                tabSelected={tabActiveKey}
              />
            </Tabs.TabPane>
            {/* <Tabs.TabPane
              tab={L(tabKeys.tabChangeInformation)}
              key={tabKeys.tabChangeInformation}
            >
              <RequestToChangeInformation
                tabKey={tabKeys.tabChangeInformation}
                tabSelected={tabActiveKey}
              />
            </Tabs.TabPane>

            <Tabs.TabPane
              tab={L(tabKeys.tabApprovalChangeIformation)}
              key={tabKeys.tabApprovalChangeIformation}
            >
              <ApprovalRequestChangeInformation
                tabKey={tabKeys.tabApprovalChangeIformation}
                tabSelected={tabActiveKey}
              />
            </Tabs.TabPane> */}
          </Tabs>
        </div>
      </>
    )
  })
)

export default CustomerManagement
