import DataTable from "@components/DataTable"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { ModuleEnum } from "@lib/enum"
import { renderDateTime } from "@lib/helper"
import FloorStaffStore from "@stores/floorStaff/floorStaffStore"
import Stores from "@stores/storeIdentifier"
import { Table, Tag } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"

interface IActivityProps {
  id: any
  tabActiveKey: string
  floorStaffStore: FloorStaffStore
}

const tabKeys = {
  opportunity: "TAB_PROJECT_OPPORTUNITY",
}

const TabOpportunity: React.FC<IActivityProps> = inject(Stores.FloorStaffStore)(
  observer((props: IActivityProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState({ isActive: true })

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
      getAll()
    }

    const handleFilterChange = async (newFilter) => {
      setFilters({ ...filters, ...newFilter })
    }

    const getAll = async () => {
      await props.floorStaffStore.getAllOpportunityById({
        customerId: [props.id],
        maxResultCount: maxResultCount,
        skipCount: skipCount,
        ...filters,
      })
    }

    const exportExcel = async () => {}

    const columns = [
      {
        title: L("OPPORTUNITY_TABLE_NAME"),
        dataIndex: "inquiryName",
        key: "inquiryName",
        render: (name) => <>{name}</>,
      },
      {
        title: L("OPPORTUNITY_STATUS"),
        dataIndex: "status",
        key: "statusDetail",
        render: (status) => <Tag>{status?.name}</Tag>,
      },
      {
        title: L("OPPORTUNITY_SUB_STATUS"),
        dataIndex: "statusDetail",
        key: "statusDetail",
        render: (statusDetail) => <Tag>{statusDetail?.name}</Tag>,
      },
      {
        title: L("CUSTOMER"),
        dataIndex: "customer",
        key: "customer",
        render: (customer) => customer?.fullName,
      },
      {
        title: L("OPPORTUNITY_PROJECTS"),
        dataIndex: "inquiryProjectMap",
        key: "inquiryProjectMap",
        render: (inquiryProjectMap) =>
          inquiryProjectMap
            ?.map((item) => item?.project.projectName)
            .join(", "),
      },
      {
        title: L("OPPORTUNITY_CREATED_DATE"),
        dataIndex: "creationTime",
        key: "creationTime",
        render: renderDateTime,
      },
      SystemHistoryColumn,
    ]

    useEffect(() => {
      if (props.tabActiveKey === tabKeys.opportunity) {
        getAll()
      }
    }, [props.id, props.tabActiveKey, filters, maxResultCount, skipCount])

    return (
      <>
        <DataTable
          filterMasterModule={ModuleEnum.INQUIRY}
          onRefresh={getAll}
          exportExcel={exportExcel}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"CUSTOMER_LIST_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total:
              props.floorStaffStore?.tabOpportunityTableData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            loading={props.floorStaffStore.isLoading}
            rowKey={(record) => record?.id}
            columns={columns}
            pagination={false}
            dataSource={
              props.floorStaffStore.tabOpportunityTableData?.items ?? []
            }
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
      </>
    )
  })
)

export default withRouter(TabOpportunity)
