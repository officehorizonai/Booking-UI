import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"
import UnitTypeParent from "./components/unitTypeParent"
import UnitTypeChild from "./components/unitTypeChild"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  unitTypeParent: "MASTER_DATA_TAB_UNIT_TYPE_PARENT",
  unitTypeChildren: "MASTER_DATA_TAB_UNIT_TYPE_CHILD",
}

const UnitType: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ appDataStore }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.unitTypeParent)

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
            tab={L(tabKeys.unitTypeParent)}
            key={tabKeys.unitTypeParent}
          >
            <UnitTypeParent />
          </Tabs.TabPane>

          <Tabs.TabPane
            tab={L(tabKeys.unitTypeChildren)}
            key={tabKeys.unitTypeChildren}
          >
            <UnitTypeChild
              tabKey={tabKeys.unitTypeChildren}
              tabSelected={tabActiveKey}
            />
          </Tabs.TabPane>
        </Tabs>
      </>
    )
  })
)
export default withRouter(UnitType)
