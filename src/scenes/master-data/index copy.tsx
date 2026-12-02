import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import { appPermissions } from "@lib/appconst"
import TownShip from "./townShip"
import ProjectFacility from "./projectFacility"
import UnitFacility from "./unitFacility"
import UnitDesign from "./unitDesign"
import CustomerSource from "./customerSource"
import UnitType from "./unitType"
import Project from "./project"
import Unit from "./unit"
import Tower from "./tower"

interface IProps {
  appDataStore: AppDataStore
}

const tabKeys = {
  townShip: "MASTER_DATA_TAB_TOWSHIP",
  project: "MASTER_DATA_TAB_PROJECT",
  tower: "MASTER_DATA_TAB_TOWER",
  unit: "MASTER_DATA_TAB_UNIT",
  unitType: "MASTER_DATA_TAB_UNIT_TYPE",
  unitDesign: "MASTER_DATA_TAB_UNIT_DESIGN",
  source: "MASTER_DATA_TAB_SOURCE",
  unitFacility: "MASTER_DATA_TAB_UNIT_FACILITY",
  projectFacility: "MASTER_DATA_TAB_PROJECT_FACILITY",
}

const MasterData: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ appDataStore }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.townShip)

    const changeTab = (tabKey) => {
      setTabActiveKey(tabKey)
    }

    return (
      <div className="container-element">
        <Tabs
          activeKey={tabActiveKey}
          className="custom-tabs"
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
          {isGranted(appPermissions.masterData.projectFacility.read) && (
            <Tabs.TabPane
              tab={L(tabKeys.projectFacility)}
              key={tabKeys.projectFacility}
            >
              <ProjectFacility />
            </Tabs.TabPane>
          )}
          {isGranted(appPermissions.masterData.unitFacility.read) && (
            <Tabs.TabPane
              tab={L(tabKeys.unitFacility)}
              key={tabKeys.unitFacility}
            >
              <UnitFacility />
            </Tabs.TabPane>
          )}
          {isGranted(appPermissions.masterData.unitDesign.read) && (
            <Tabs.TabPane tab={L(tabKeys.unitDesign)} key={tabKeys.unitDesign}>
              <UnitDesign />
            </Tabs.TabPane>
          )}
          {isGranted(appPermissions.masterData.unitType.read) && (
            <Tabs.TabPane tab={L(tabKeys.unitType)} key={tabKeys.unitType}>
              <UnitType />
            </Tabs.TabPane>
          )}
          {isGranted(appPermissions.masterData.customerSource.read) && (
            <Tabs.TabPane tab={L(tabKeys.source)} key={tabKeys.source}>
              <CustomerSource />
            </Tabs.TabPane>
          )}
        </Tabs>
      </div>
    )
  })
)
export default MasterData
