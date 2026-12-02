import DataTable from "@components/DataTable"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { ModuleEnum } from "@lib/enum"
import TradingFloorStore from "@stores/floorStaff/tradingFloorStore"
import Stores from "@stores/storeIdentifier"
import { Table } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import { ReactComponent as Bell } from "@assets/icons/Bell.svg"
import { ReactComponent as Home } from "@assets/icons/home.svg"
import { ReactComponent as Notebook } from "@assets/icons/Notebook.svg"
import { formatNumber, renderDateTime } from "@lib/helper"

interface IActivityProps {
  id: any
  tabActiveKey: string
  tradingFloorStore: TradingFloorStore
}

const tabKeys = {
  cart: "TAB_CART",
}

const TabCart: React.FC<IActivityProps> = inject(Stores.TradingFloorStore)(
  observer((props: IActivityProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
      getAll()
    }

    const getAll = async () => {
      await props.tradingFloorStore.getAllCartByAgency({
        agencyMasterId: props.id,
        maxResultCount: maxResultCount,
        skipCount: skipCount,
      })
    }

    const columns = [
      {
        title: L("CART_LIST_CART_CODE"),
        dataIndex: "cart",
        key: "cart",
        render: (cart) => <div>{cart?.code}</div>,
      },
      {
        title: L("CART_LIST_CART_NAME"),
        dataIndex: "cart",
        key: "cart",
        render: (cart) => <>{cart?.name}</>,
      },
      {
        title: L("CART_LIST_AGENCY_SELECT"),
        dataIndex: "agencyMaster",
        key: "agencyMaster",
        render: (agencyMaster) => <>{agencyMaster?.name}</>,
      },
      {
        title: L("CART_LIST_OVERVIEW"),
        dataIndex: "totalBookings",
        key: "totalBookings",
        render: (totalBookings, item) => (
          <div className="w-100 d-flex">
            <div className="d-flex align-items-center w-30">
              <Home className="mr-1" />
              {formatNumber(item?.totalUnits)}
            </div>
            <div className="d-flex align-items-center w-30">
              <Bell className="mr-1" />
              {formatNumber(totalBookings)}
            </div>
            <div className="d-flex align-items-center w-30">
              <Notebook className="mr-1" />
              {formatNumber(item?.totalContracts)}
            </div>
          </div>
        ),
      },
      {
        title: L("CART_LIST_TIME_BOOKING"),
        dataIndex: "cart",
        key: "cart",
        render: (cart) => renderDateTime(cart?.creationTime),
      },
      SystemHistoryColumn,
    ]
    useEffect(() => {
      if (props.tabActiveKey === tabKeys.cart) {
        getAll()
      }
    }, [props.id, props.tabActiveKey, maxResultCount, skipCount])

    return (
      <>
        <DataTable
          filterMasterModule={ModuleEnum.CUSTOMER}
          onRefresh={getAll}
          pagination={{
            pageSize: maxResultCount,
            total: props.tradingFloorStore?.tabCartTableData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            loading={props.tradingFloorStore.isLoading}
            rowKey={(record) => record?.id}
            columns={columns}
            pagination={false}
            dataSource={props.tradingFloorStore.tabCartTableData?.items ?? []}
            scroll={{
              x: "fit-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
      </>
    )
  })
)

export default withRouter(TabCart)
