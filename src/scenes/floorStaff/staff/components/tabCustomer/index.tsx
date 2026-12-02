import DataTable from "@components/DataTable"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import {
  CustomerGroupEnum,
  CustomerTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import AppDataStore from "@stores/appDataStore"
import FloorStaffStore from "@stores/floorStaff/floorStaffStore"
import Stores from "@stores/storeIdentifier"
import { Table, Tag } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"

interface IActivityProps {
  id: any
  tabActiveKey: string
  appDataStore: AppDataStore
  floorStaffStore: FloorStaffStore
}

const tabKeys = {
  customer: "TAB_ALLOCATED_CUSTOMER",
}

const CustomerTypes = getOptionsFromEnum(CustomerTypeEnum)
const CustomerGroup = getOptionsFromEnum(CustomerGroupEnum)

const TabCustomer: React.FC<IActivityProps> = inject(
  Stores.FloorStaffStore,
  Stores.AppDataStore
)(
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
      await props.floorStaffStore.getAllCustomerById({
        consultantId: props.id,
        maxResultCount: maxResultCount,
        skipCount: skipCount,
        ...filters,
      })
    }

    const exportExcel = async () => {}

    const sources = props.appDataStore?.sources ?? []

    const columns = [
      {
        title: L("NAME"),
        dataIndex: "fullName",
        key: "fullName",
        render: (fullName) => fullName,
      },
      {
        title: L("EMAIL"),
        dataIndex: "customerEmailAddresses",
        key: "customerEmailAddresses",
        render: (customerEmailAddresses) =>
          customerEmailAddresses?.emailAddresses,
      },
      {
        title: L("PHONE_NUMBER"),
        dataIndex: "customerPhoneNumbers",
        key: "customerPhoneNumbers",
        render: (customerPhoneNumbers) => customerPhoneNumbers?.phoneNumber,
      },
      {
        title: L("CUSTOMER_LIST_CUSTOMER_TYPE"),
        dataIndex: "customerType",
        key: "customerType",
        render: (type) =>
          CustomerTypes?.find((item) => item?.value === type)?.label,
      },
      {
        title: L("TOTAL_CONTRACT"),
        dataIndex: "totalContracts",
        key: "totalContracts",
        render: (totalContracts) => totalContracts,
      },
      {
        title: L("SOURCE"),
        dataIndex: "source",
        key: "source",
        render: (source) => sources.find((en) => en.id === source?.id)?.name,
      },
      {
        title: L("CUSTOMER_DETAIL_CUSTOMER_GROUP"),
        dataIndex: "customerGroups",
        key: "customerGroups",
        render: (group) =>
          group?.map((item, index) => (
            <Tag key={index}>
              {CustomerGroup.find((en) => en.value === item)?.label}
            </Tag>
          )),
      },
      SystemHistoryColumn,
    ]

    useEffect(() => {
      if (props.tabActiveKey === tabKeys.customer) {
        getAll()
      }
    }, [props.id, props.tabActiveKey, filters, maxResultCount, skipCount])

    return (
      <>
        <DataTable
          onRefresh={getAll}
          exportExcel={exportExcel}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"CUSTOMER_LIST_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total: props.floorStaffStore?.tabCustomerTableData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            loading={props.floorStaffStore.isLoading}
            rowKey={(record) => record?.id}
            columns={columns}
            pagination={false}
            dataSource={props.floorStaffStore.tabCustomerTableData?.items ?? []}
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

export default withRouter(TabCustomer)
