import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"
import PhaseCodeChild from "./phaseCodeChild"
import PhaseCodeParent from "./phaseCodeParent"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  PhaseCodeParent: "MASTER_DATA_TAB_PhASE_CODE_PARENT",
  PhaseCodeChild: "MASTER_DATA_TAB_PHASE_CODE_CHILD",
}

const PhaseCode: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ appDataStore }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.PhaseCodeParent)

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
            tab={L(tabKeys.PhaseCodeParent)}
            key={tabKeys.PhaseCodeParent}
          >
            <PhaseCodeParent
              tabKey={tabKeys.PhaseCodeParent}
              tabSelected={tabActiveKey}
            />
          </Tabs.TabPane>

          <Tabs.TabPane
            tab={L(tabKeys.PhaseCodeChild)}
            key={tabKeys.PhaseCodeChild}
          >
            <PhaseCodeChild
              tabKey={tabKeys.PhaseCodeChild}
              tabSelected={tabActiveKey}
            />
          </Tabs.TabPane>
        </Tabs>
      </>
    )
  })
)
export default withRouter(PhaseCode)
