import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import Contract from "./contract"
import ContractEvent from "./contractEvent"
import SalePolicyStore from "@stores/salePolicy/salePolicyStore"
import PromotionProgramStore from "@stores/promotionProgram/promotionProgramStore"

interface IProps {
  appDataStore: AppDataStore
  salePolicyStore: SalePolicyStore
  promotionProgramStore: PromotionProgramStore
}

const tabKeys = {
  contract: "TAB_CONTRACT",
  debt: "TAB_DEBT",
  contractEvent: "TAB_CONTRACT_EVENT",
  approveContractEvent: "TAB_APPROVE_CONTRACT_EVENT",
}

const ContractManagement: React.FC<IProps> = inject(
  Stores.AppDataStore,
  Stores.SalePolicyStore,
  Stores.PromotionProgramStore
)(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.contract)

    useEffect(() => {
      props.appDataStore.getListContractType()
      props.appDataStore.getListPaymentProgress()
      props.appDataStore.getListProject()
      props.appDataStore.getListTower()
      props.promotionProgramStore.getListSpecial()
      props.salePolicyStore.getAll({
        maxResultCount: 100,
        isActive: true,
      })
    }, [props.appDataStore])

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
            <Tabs.TabPane tab={L(tabKeys.contract)} key={tabKeys.contract}>
              <Contract tabKey={tabKeys.contract} tabSelected={tabActiveKey} />
            </Tabs.TabPane>

            <Tabs.TabPane tab={L(tabKeys.debt)} key={tabKeys.debt}>
              <ContractEvent
                tabKey={tabKeys.contractEvent}
                tabSelected={tabActiveKey}
              />
            </Tabs.TabPane>
            <Tabs.TabPane
              tab={L(tabKeys.contractEvent)}
              key={tabKeys.contractEvent}
            >
              <ContractEvent
                tabKey={tabKeys.contractEvent}
                tabSelected={tabActiveKey}
              />
            </Tabs.TabPane>
            <Tabs.TabPane
              tab={L(tabKeys.approveContractEvent)}
              key={tabKeys.approveContractEvent}
            >
              <ContractEvent
                tabKey={tabKeys.approveContractEvent}
                tabSelected={tabActiveKey}
              />
            </Tabs.TabPane>
          </Tabs>
        </div>
      </>
    )
  })
)

export default ContractManagement
