import React, { useState } from "react"

import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import Unit from "./unit"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  tabUnit: "TAB_UNIT",
}

const ProductManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((_props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabUnit)
    React.useEffect(() => {
      initMasterData()
    }, [])

    const initMasterData = () => {
      Promise.all([
        _props.appDataStore.GetListUnitFacility(),
      ]).catch(console.error)
    }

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
            <Tabs.TabPane tab={L(tabKeys.tabUnit)} key={tabKeys.tabUnit}>
              <Unit />
            </Tabs.TabPane>
          </Tabs>
        </div>
      </>
    )
  })
)

export default ProductManagement
