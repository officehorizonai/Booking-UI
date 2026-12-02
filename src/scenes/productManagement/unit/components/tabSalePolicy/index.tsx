import * as React from "react"
import { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import { Table } from "antd"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { TagsOutlined } from "@ant-design/icons"
import AppConsts from "@lib/appconst"
import SalePolicyStore from "@stores/salePolicy/salePolicyStore"
export interface IActivityProps {
  unitId: any
  salePolicyStore: SalePolicyStore
  tabKey?: any
  tabSelected?: any
}
const { align } = AppConsts
const TabSalePolicy: React.FC<IActivityProps> = inject(Stores.SalePolicyStore)(
  observer(({ unitId, tabSelected, salePolicyStore, ...props }) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
      getAll()
    }

    useEffect(() => {
      getAll()
    }, [unitId, tabSelected])

    const getAll = async () => {
      await salePolicyStore.getAll({
        unitId: unitId,
        maxResultCount,
        skipCount,
      })
    }

    const columns = [
      {
        title: L("SALE_POLICY_LIST_DISPLAY_NAME"),
        dataIndex: "name",
        ellipsis: false,
        key: "name",
        render: (name) => <>{name}</>,
      },
      {
        title: L("SALE_POLICY_LIST_PROMOTION_PROGRAM"),
        dataIndex: "promotions",
        key: "promotions",
        align: align.left,
        ellipsis: true,
        render: (promotions) => (
          <>
            {promotions?.map((item) => (
              <span>
                <TagsOutlined style={{ color: "#961212", fontSize: 16 }} />{" "}
                {item?.name} <br />
              </span>
            ))}
          </>
        ),
      },
      {
        title: L("SALE_POLICY_LIST_PAYMENT_SCHEDULE"),
        dataIndex: "paymentSchedules",
        key: "paymentSchedules",
        align: align.left,
        ellipsis: true,
        render: (paymentSchedules) => (
          <>
            {paymentSchedules?.map((item) => (
              <span>
                {item?.name} <br />
              </span>
            ))}
          </>
        ),
      },
    ]

    const { tableData, isLoading } = salePolicyStore
    return (
      <>
        <DataTable
          onRefresh={getAll}
          pagination={{
            pageSize: maxResultCount,
            total: tableData.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            loading={isLoading}
            rowKey="id"
            columns={columns}
            pagination={false}
            dataSource={tableData.items ?? []}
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

export default withRouter(TabSalePolicy)
