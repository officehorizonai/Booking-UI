import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import Products from "./products"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  apartment: "PRODUCTS_TAB_APARTMENT",
  vila: "PRODUCTS_TAB_VILLA",
}

const ProductsManagement: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.apartment)

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }
    React.useEffect(() => {
      initMasterData()
    }, [])

    const initMasterData = () => {
      Promise.all([
        props.appDataStore.GetListUnitFacility(),
        props.appDataStore.getListCart(),
      ]).catch(console.error)
    }

    return (
      <>
        <div className="w-100 h-100">
          <Tabs
            // className="custom-tabs"
            activeKey={tabActiveKey}
            onTabClick={changeTab}
          >
            <Tabs.TabPane tab={L(tabKeys.apartment)} key={tabKeys.apartment}>
              <Products tabKey={tabKeys.apartment} tabSelected={tabActiveKey} />
            </Tabs.TabPane>
            {/* <Tabs.TabPane
              tab={L(tabKeys.vila)}
              key={tabKeys.vila}
            ></Tabs.TabPane> */}
          </Tabs>
        </div>
      </>
    )
  })
)

export default ProductsManagement
