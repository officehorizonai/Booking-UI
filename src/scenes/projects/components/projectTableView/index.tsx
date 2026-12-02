import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Col, Row, Table } from "antd"
import { L } from "@lib/abpUtility"

import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { useState, useEffect } from "react"
import ProjectMasterStore from "@stores/master-data/projectMasterStore"
import FilterSelect from "@components/Filter/FilterSelect"
import AppDataStore from "@stores/appDataStore"

interface IProps {
  projectMasterStore: ProjectMasterStore
  appDataStore: AppDataStore
  gotoDetail: (id: any) => void
}

const ProjectsTable = inject(
  Stores.ProjectMasterStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.projectMasterStore.getAll({
        ...filters,
        getBookingInfo: true,
        maxResultCount,
        skipCount,
      })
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

    const columns = gettColumns({
      title: L("PROJECT_LIST_PROJECT_NAME"),
      dataIndex: "projectName",
      key: "projectName",
      width: 180,
      fixed: "left",
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => props.gotoDetail(item.id)}>
            <a className="link-text-table text-semi-bold">{name}</a>
          </div>
        </div>
      ),
    })
    const renderFilterComponent = () => (
      <Row gutter={[8, 0]}>
        <Col span={6}>
          <FilterSelect
            placeholder={L("FILTER_TOWN_SHIP")}
            value={filters?.townShipId}
            onChange={(value) => handleFilterChange({ townShipId: value })}
            options={townships}
          />
        </Col>
      </Row>
    )
    const {
      projectMasterStore: { tableData, isLoading },
      appDataStore: { townships },
    } = props
    return (
      <div className="flex column flex-1 h-100 w-100">
        <DataTable
          multiActionComponent={renderFilterComponent()}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"PROJECT_LIST_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total: tableData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            dataSource={tableData?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "fit-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
      </div>
    )
  })
)
export default withRouter(ProjectsTable)
