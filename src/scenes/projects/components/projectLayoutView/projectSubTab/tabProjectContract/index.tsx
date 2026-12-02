import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"
import MasterDataStore from "@stores/master-data/masterDataStore"
import Stores from "@stores/storeIdentifier"
import { Card, Col, Empty, Row, Spin } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import DataTable from "@components/DataTable"
import AppDataStore from "@stores/appDataStore"
import agencyMasterService from "@services/agencyMaster/agencyMasterService"
import CardContract from "./cardContract"
import ContractStore from "@stores/contract/contractStore"
type IProps = {
  contractStore: ContractStore
  masterDataStore: MasterDataStore
  appDataStore: AppDataStore
  projectId: any
  tabKey?: any
  tabSelected?: any
}
const ProjectContract = inject(
  Stores.ContractStore,
  Stores.AppDataStore,
  Stores.MasterDataStore
)(
  observer(
    ({ projectId, masterDataStore, tabKey, tabSelected, ...props }: IProps) => {
      const [filters, setFilters] = useState<any>(undefined)
      const [listAgencyMaster, setListAgencyMaster] = useState<any>([])
      const [maxResultCount, setMaxResultCount] = useState(10)
      const [skipCount, setSkipCount] = useState(0)

      useEffect(() => {
        getListAgencyMaster()
      }, [projectId])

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
          agencyMasterId: undefined,
        })
      }, [projectId])

      const getListAgencyMaster = async () => {
        const res = await agencyMasterService.getListForAdmin({
          projectId: projectId,
          isCoutingBookings: true,
        })
        setListAgencyMaster(res || [])
      }
      const getAll = async () => {
        if (projectId && filters?.agencyMasterId) {
          await props.contractStore.getAll({
            projectId: projectId,
            ...filters,
            getBookingInfo: true,
            maxResultCount,
            skipCount,
          })
        } else {
          props.contractStore.emptyTable()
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

      const {
        contractStore: { tableData, isLoading },
        appDataStore: { towers, floors },
      } = props
      return (
        <div className="flex h-100 column">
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
                      <div>{L("PROJECT_BOOKING_AGENCY_MASTER")}</div>
                      <div>
                        {listAgencyMaster?.map((item) => {
                          const isSelected =
                            filters?.agencyMasterId === item?.id
                          return (
                            <div
                              key={item?.id}
                              onClick={() =>
                                handleFilterChange({ agencyMasterId: item?.id })
                              }
                              className={`py-1 px-2 pointer rounded flex space-between gap-1   ${
                                isSelected ? "bg-selected" : ""
                              } `}
                            >
                              <span>{item?.name}</span>
                              <span>{formatNumber(item?.totalBookings)}</span>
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
                          "PROJECT_UNIT_COUNT_CONTRACT_{0}",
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
                            return (
                              <CardContract key={index} contractData={item} />
                            )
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

export default withRouter(ProjectContract)
