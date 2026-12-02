import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"
import MasterDataStore from "@stores/master-data/masterDataStore"
import UnitMasterStore from "@stores/master-data/unitMasterStore"
import Stores from "@stores/storeIdentifier"
import { Card, Col, Empty, Row, Spin } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import CardUnit from "./cardUnit"
import DataTable from "@components/DataTable"
import AppDataStore from "@stores/appDataStore"
type IProps = {
  unitMasterStore: UnitMasterStore
  masterDataStore: MasterDataStore
  appDataStore: AppDataStore
  projectId: any

  tabKey?: any
  tabSelected?: any
}
const ProjectUnit = inject(
  Stores.UnitMasterStore,
  Stores.AppDataStore,
  Stores.MasterDataStore
)(
  observer(
    ({ projectId, masterDataStore, tabKey, tabSelected, ...props }: IProps) => {
      const [filters, setFilters] = useState<any>(undefined)
      const [maxResultCount, setMaxResultCount] = useState(10)
      const [skipCount, setSkipCount] = useState(0)
      useEffect(() => {
        getAll()
      }, [filters, projectId, skipCount, maxResultCount])
      useEffect(() => {
        if (tabSelected === tabKey) {
          getAll()
        }
      }, [tabSelected])
      useEffect(() => {
        props.appDataStore.getListFloors(projectId, {})
        handleFilterChange({
          towerIds: undefined,
          floorNames: undefined,
          productTypeIds: undefined,
        })
      }, [projectId])
      useEffect(() => {
        const fetchData = async () => {
          await Promise.all([
            masterDataStore.getListPropertyType({
              isCountingUnits: true,
              projectId: projectId,
              towerId: filters?.towerIds,
              floorName: filters?.floorNames,
            }),
          ])
        }
        fetchData()
      }, [projectId, filters?.towerIds, filters?.floorNames])

      const getAll = async () => {
        if (projectId && filters?.productTypeIds) {
          await props.unitMasterStore.getAll({
            projectId: projectId,
            ...filters,
            getBookingInfo: true,
            maxResultCount,
            skipCount,
          })
        } else {
          props.unitMasterStore.emptyTable()
        }
      }
      const handleTableChange = (pagination: any) => {
        setSkipCount((pagination.current - 1) * maxResultCount)
        setMaxResultCount(pagination.pageSize)
      }
      const handleFilterChange = async (newFilter) => {
        setFilters((prevFilters) => {
          const updatedFilters = { ...prevFilters, ...newFilter }
          return updatedFilters
        })
        handleTableChange({
          current: 1,
          pageSize: maxResultCount,
        })
      }
      const { listPropertyType } = masterDataStore
      const {
        unitMasterStore: { tableData, isLoading },
        appDataStore: { towers, floors },
      } = props
      return (
        <div className="flex h-100 column ">
          <div className="h-100 flex column gap-2">
            <Card>
              <Row gutter={[8, 8]}>
                <Col sm={{ span: 8 }}>
                  <FilterSelect
                    placeholder={L("UNIT_FILTER_BLOCK")}
                    value={filters?.towerIds}
                    onChange={(value) =>
                      handleFilterChange({ towerIds: value })
                    }
                    options={
                      towers?.filter(
                        (tower) => tower?.projectId === projectId
                      ) || []
                    }
                  />
                </Col>
                <Col sm={{ span: 8 }}>
                  <FilterSelect
                    placeholder={L("UNIT_FILTER_FLOOR")}
                    value={filters?.floorNames}
                    onChange={(value) =>
                      handleFilterChange({ floorNames: value })
                    }
                    options={floors}
                  />
                </Col>
              </Row>
            </Card>
            <div className="flex-1 h-100px">
              <Row gutter={[8, 8]} className="h-100">
                <Col span={6} className="h-100">
                  <Card style={{ overflow: "hidden" }}>
                    <div className="flex column gap-2">
                      <div>{L("PROJECT_UNIT_PROPERTY_TYPE")}</div>
                      <div>
                        {listPropertyType?.map((item) => {
                          const isSelected =
                            filters?.productTypeIds === item?.id
                          return (
                            <div
                              key={item?.id}
                              onClick={() =>
                                handleFilterChange({ productTypeIds: item?.id })
                              }
                              className={`py-1 px-2 pointer rounded flex space-between gap-1   ${
                                isSelected ? "bg-selected" : ""
                              } `}
                            >
                              <span>{item?.name}</span>
                              <span>{formatNumber(item?.totalUnits)}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </Card>
                </Col>
                <Col span={18} className="h-100">
                  <div className="flex column gap-2 h-100">
                    <div className="flex-1 h-100px">
                      <DataTable
                        multiActionComponent={L(
                          "PROJECT_UNIT_COUNT_UNIT_{0}",
                          tableData.totalCount
                        )}
                        tableLineStyle={{ overflow: "auto" }}
                        pagination={{
                          pageSize: maxResultCount,
                          total: tableData.totalCount,
                          onChange: handleTableChange,
                        }}
                      >
                        <Spin spinning={isLoading}>
                          {tableData?.items?.map((item, index) => {
                            return <CardUnit key={index} unitData={item} />
                          })}
                          {tableData?.items?.length === 0 && <Empty />}
                        </Spin>
                      </DataTable>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          </div>
        </div>
      )
    }
  )
)

export default withRouter(ProjectUnit)
