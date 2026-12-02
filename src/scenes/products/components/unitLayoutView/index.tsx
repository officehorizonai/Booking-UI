import React, { useEffect, useMemo, useState } from "react"
import { Badge, Collapse, Empty } from "antd"

import _ from "lodash"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import UnitMasterStore from "@stores/master-data/unitMasterStore"
import UnitDetail from "./unitDetail"
import FilterSelect from "@components/Filter/FilterSelect"
import { isGranted, L } from "@lib/abpUtility"
import AppDataStore from "@stores/appDataStore"
import { MinusCircleOutlined, PlusCircleOutlined } from "@ant-design/icons"
import { appPermissions } from "@lib/appconst"
const { Panel } = Collapse

type IProps = {
  unitMasterStore: UnitMasterStore
  unitData?: any
  appDataStore: AppDataStore
}

const UnitsLayoutView = inject(
  Stores.UnitMasterStore,
  Stores.AppDataStore
)(
  observer(({ unitMasterStore, appDataStore, unitData, ...props }: IProps) => {
    const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null)
    const [projectId, setProjectId] = useState<string | null>(null)
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([])
    useEffect(() => {
      setProjectId(appDataStore.projects[0]?.id || null)
    }, [appDataStore.projects])

    useEffect(() => {
      getData(projectId)
    }, [projectId])

    useEffect(() => {
      setSelectedUnitId(unitData?.id || null)
      setProjectId(unitData?.projectId || null)
    }, [unitData?.id])

    const unitsData: any = useMemo(() => {
      if (
        Array.isArray(unitMasterStore.listFromtower) &&
        unitMasterStore.listFromtower.length > 0
      ) {
        return unitMasterStore.listFromtower
      }
      return []
    }, [unitMasterStore.listFromtower])

    const getData = async (id: any) => {
      if (id) {
        await unitMasterStore.getListFromTower(id)
      }
    }

    const handleSelect = (key: string) => {
      setSelectedUnitId(key)
    }
    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }
    const { projects } = appDataStore
    return (
      <div className="flex h-100 w-100">
        <div
          className="flex column h-100"
          style={{
            width: 260,
            background: "#fff",
            borderRight: "1px solid #eee",
            padding: 4,
          }}
        >
          <FilterSelect
            value={projectId}
            placeholder={L("PRODUCT_FILTER_PROJECT")}
            onChange={(value) => {
              setProjectId(value)
            }}
            options={projects ?? []}
            allowClear={false}
          />
          <div style={{ overflowY: "auto" }}>
            <Collapse
              activeKey={activeKeyCollapse}
              onChange={onCollapChange}
              className="tree-colapse"
              ghost
              expandIcon={({ isActive }) =>
                isActive ? <MinusCircleOutlined /> : <PlusCircleOutlined />
              }
            >
              {unitsData?.map((tower: any, towerIndex) => (
                <Panel
                  key={`tower-${towerIndex}`}
                  header={
                    <span>
                      <Badge
                        status={`${tower.isActive ? "success" : "error"}`}
                      />
                      <strong>Tháp/Block: {tower.name}</strong>
                    </span>
                  }
                >
                  <Collapse
                    ghost
                    style={{ margin: 0 }}
                    size="small"
                    expandIcon={({ isActive }) =>
                      isActive ? (
                        <MinusCircleOutlined />
                      ) : (
                        <PlusCircleOutlined />
                      )
                    }
                  >
                    {Object.values(tower.floors || {}).map(
                      (floor: any, floorIndex) => (
                        <Panel
                          key={`floor-${towerIndex}-${floorIndex}`}
                          header={
                            <span>
                              <strong>{floor.floorName}</strong>
                            </span>
                          }
                        >
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: 4,
                            }}
                          >
                            {floor.units?.map((unit: any, unitIndex) => {
                              const isSelected = selectedUnitId === unit?.id
                              return (
                                <div
                                  key={`unit-${unitIndex}`}
                                  onClick={
                                    isGranted(
                                      appPermissions.masterData.unitMasterData
                                        .detail
                                    )
                                      ? () => handleSelect(unit?.id)
                                      : undefined
                                  }
                                  className={`ml-4 p-1 pointer flex center-items gap-1 rounded-lg ${
                                    isSelected ? "bg-selected" : ""
                                  }`}
                                >
                                  <Badge
                                    status={`${
                                      unit.isActive ? "success" : "error"
                                    }`}
                                  />
                                  <span>
                                    [{unit?.fullUnitCode ?? "--"}]{" "}
                                    {unit?.unitName ?? "--"}
                                  </span>
                                </div>
                              )
                            })}
                          </div>
                        </Panel>
                      )
                    )}
                  </Collapse>
                </Panel>
              ))}
              {unitsData.length === 0 && (
                <Empty className="p-4 flex column center-items" />
              )}
            </Collapse>
          </div>
        </div>
        <div
          className=" flex column gap-2 flex-1"
          style={{ maxWidth: "calc(100% - 260px)" }}
        >
          {selectedUnitId ? <UnitDetail unitId={selectedUnitId} /> : <Empty />}
        </div>
      </div>
    )
  })
)
export default withRouter(UnitsLayoutView)
