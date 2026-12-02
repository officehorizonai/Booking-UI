import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { NotificationMethodEnum } from "@lib/enum"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import { Tabs } from "antd"
import { inject, observer } from "mobx-react"
import React, { useState } from "react"
import Templates from "./templates"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  email: "TEMPLATE_TAB_EMAIL",
  sms: "TEMPLATE_TAB_SMS",
}

const TemplateMailAndSms: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.email)

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    return (
      <>
        <div className="w-100 h-100">
          <Tabs activeKey={tabActiveKey} onTabClick={changeTab}>
            <Tabs.TabPane tab={L(tabKeys.email)} key={tabKeys.email}>
              <Templates
                type={NotificationMethodEnum.EMAIL}
                tabKey={tabKeys.email}
                tabSelected={tabActiveKey}
              />
            </Tabs.TabPane>
          </Tabs>
        </div>
      </>
    )
  })
)

export default withRouter(TemplateMailAndSms)
