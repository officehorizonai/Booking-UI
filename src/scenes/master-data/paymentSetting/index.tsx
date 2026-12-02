import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"
import PaymentPeriod from "./paymentPeriod"
import PaymentPhase from "./paymentPhase"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  paymentPhase: "MASTER_DATA_TAB_PAYMENT_PHASE",
  paymentPeriod: "MASTER_DATA_TAB_PAYMENT_PERIOD",
}

const PaymentSetting: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ appDataStore }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.paymentPhase)

    const changeTab = (tabKey) => {
      setTabActiveKey(tabKey)
    }

    return (
      <>
        <Tabs
          activeKey={tabActiveKey}
          className="custom-tabs-lv2"
          onTabClick={changeTab}
        >
          <Tabs.TabPane
            tab={L(tabKeys.paymentPhase)}
            key={tabKeys.paymentPhase}
          >
            <PaymentPhase />
          </Tabs.TabPane>

          <Tabs.TabPane
            tab={L(tabKeys.paymentPeriod)}
            key={tabKeys.paymentPeriod}
          >
            <PaymentPeriod />
          </Tabs.TabPane>
        </Tabs>
      </>
    )
  })
)
export default withRouter(PaymentSetting)
