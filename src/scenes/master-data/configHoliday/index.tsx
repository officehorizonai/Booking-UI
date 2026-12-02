import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"
import ConfigWorkDay from "./components/WorkDay"
import ConfigTetHoliday from "./components/TetHoliday"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  TET_HOLIDAY: "MASTER_DATA_TAB_TET_HOLIDAY",
  WORK_DAY: "MASTER_DATA_TAB_WORK_DAY",
}

const ConfigHoliday: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ appDataStore }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.TET_HOLIDAY)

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
          <Tabs.TabPane tab={L(tabKeys.TET_HOLIDAY)} key={tabKeys.TET_HOLIDAY}>
            <ConfigTetHoliday
              tabKey={tabKeys.TET_HOLIDAY}
              tabSelected={tabActiveKey}
            />
          </Tabs.TabPane>

          <Tabs.TabPane tab={L(tabKeys.WORK_DAY)} key={tabKeys.WORK_DAY}>
            <ConfigWorkDay
              tabKey={tabKeys.WORK_DAY}
              tabSelected={tabActiveKey}
            />
          </Tabs.TabPane>
        </Tabs>
      </>
    )
  })
)
export default withRouter(ConfigHoliday)
