import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import { appPermissions } from "@lib/appconst"
import TownShip from "../townShip"
import Project from "../project"
import Tower from "../tower"
import withRouter from "@components/Layout/Router/withRouter"
import Unit from "../unit"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  townShip: "MASTER_DATA_TAB_TOWSHIP",
  project: "MASTER_DATA_TAB_PROJECT",
  tower: "MASTER_DATA_TAB_TOWER",
  unit: "MASTER_DATA_TAB_UNIT",
}

const TownShipProjectTower: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ appDataStore }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.townShip)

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
          {isGranted(appPermissions.masterData.township.read) && (
            <Tabs.TabPane tab={L(tabKeys.townShip)} key={tabKeys.townShip}>
              <TownShip />
            </Tabs.TabPane>
          )}
          {isGranted(appPermissions.masterData.project.read) && (
            <Tabs.TabPane tab={L(tabKeys.project)} key={tabKeys.project}>
              <Project />
            </Tabs.TabPane>
          )}
          {isGranted(appPermissions.masterData.tower.read) && (
            <Tabs.TabPane tab={L(tabKeys.tower)} key={tabKeys.tower}>
              <Tower />
            </Tabs.TabPane>
          )}
          {isGranted(appPermissions.masterData.unitMasterData.read) && (
            <Tabs.TabPane tab={L(tabKeys.unit)} key={tabKeys.unit}>
              <Unit />
            </Tabs.TabPane>
          )}
        </Tabs>
      </>
    )
  })
)
export default withRouter(TownShipProjectTower)
