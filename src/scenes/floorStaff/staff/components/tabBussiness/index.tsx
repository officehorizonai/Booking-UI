import DataTable from "@components/DataTable"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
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
  bussiness: "TAB_BUSSINESS_TARGET",
}

const TabBussiness: React.FC<IActivityProps> = inject(Stores.FloorStaffStore)(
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
      await props.floorStaffStore.getAllBussinessById({
        customerId: props.id,
        maxResultCount: maxResultCount,
        skipCount: skipCount,
        ...filters,
      })
    }

    const columns = [
      {
        title: L("OPPORTUNITY_TABLE_NAME"),
        dataIndex: "inquiryName",
        ellipsis: false,
        key: "inquiryName",
        render: (name) => <>{name}</>,
      },
      {
        title: L("OPPORTUNITY_STATUS"),
        dataIndex: "status",
        ellipsis: false,
        key: "statusDetail",
        render: (status) => <Tag>{status?.name}</Tag>,
      },
      {
        title: L("OPPORTUNITY_SUB_STATUS"),
        dataIndex: "statusDetail",
        ellipsis: false,
        key: "statusDetail",
        render: (statusDetail) => <Tag>{statusDetail?.name}</Tag>,
      },
      {
        title: L("OPPORTUNITY_BUSINESS_EMPLOYEE"),
        dataIndex: "creatorUser",
        ellipsis: false,
        key: "creatorUser",
        render: (creatorUser) => <>{creatorUser?.displayName}</>,
      },
      {
        title: L("OPPORTUNITY_DESCRIPTION"),
        dataIndex: "description",
        ellipsis: true,
        width: 300,
        key: "description",
        render: (description) => <>{description}</>,
      },
    ]

    useEffect(() => {
      if (props.tabActiveKey === tabKeys.bussiness) {
        getAll()
      }
    }, [props.id, props.tabActiveKey, filters, maxResultCount, skipCount])

    return (
      <>
        <DataTable
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"CUSTOMER_LIST_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total:
              props.floorStaffStore?.tabBussinessTableData?.totalCount ?? 0,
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
              props.floorStaffStore.tabBussinessTableData?.items ?? []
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

export default withRouter(TabBussiness)
