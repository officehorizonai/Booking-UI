import DataTable from "@components/DataTable"
import withRouter from "@components/Layout/Router/withRouter"
import { ModuleEnum } from "@lib/enum"
import AllocatedCustomerStore from "@stores/floorStaff/allocatedCustomerStore"
import BussinessTargetStore from "@stores/floorStaff/bussinessTargetStore"
import FloorStaffStore from "@stores/floorStaff/floorStaffStore"
import TradingFloorStore from "@stores/floorStaff/tradingFloorStore"
import Stores from "@stores/storeIdentifier"
import { Dropdown, Table } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import getColumns from "./components/columns"
import { L, LNotification } from "@lib/abpUtility"
import modalConfirm from "@components/Modal/ModalConfirm"
import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons"
import { renderDotActive } from "@lib/helper"

interface IProps {
  floorStaffStore: FloorStaffStore
  tradingFloorStore: TradingFloorStore
  bussinessTargetStore: BussinessTargetStore
  allocatedCustomerStore: AllocatedCustomerStore
  tabKey: any
  tabSelected: any
}
const BussinessTarget = inject(
  Stores.FloorStaffStore,
  Stores.TradingFloorStore,
  Stores.BussinessTargetStore,
  Stores.AllocatedCustomerStore
)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    // const [id, setId] = useState(undefined);
    // const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.tradingFloorStore.getAll({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const goToDetail = async (id?) => {
      // if (id) {
      //   setId(id);
      //   setModalVisible(true);
      // } else {
      //   setId(undefined);
      //   setModalVisible(true);
      // }
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const activateOrDeactivate = async (id: number, isActive: boolean) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {isActive ? (
              <DeleteOutlined style={{ color: "red" }} />
            ) : (
              <RollbackOutlined />
            )}
          </div>
        ),
        content: LNotification(
          isActive
            ? "DO_YOU_WANT_TO_ACTIVATE_THIS_ITEM"
            : "DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"
        ),
        onOk: async () => {
          await props.tradingFloorStore.activateOrDeactivate(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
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

    const columns = getColumns({
      title: L("TRADINGFLOOR_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => goToDetail(item.id)}>
            <a className="link-text-table">
              {renderDotActive(item.isActive)}

              {name}
            </a>
          </div>
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                {
                  key: "active",
                  label: L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                  onClick: () => activateOrDeactivate(item.id, item.isActive),
                },
              ].filter(Boolean),
            }}
            placement="bottomLeft"
          >
            <MoreOutlined className="custom-icon-more-action-row" />
          </Dropdown>
        </div>
      ),
    })

    const {
      tradingFloorStore: { tableData, isLoading },
    } = props

    return (
      <>
        <DataTable
          filterMasterModule={ModuleEnum.AGENCYMASTER}
          onCreate={goToDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"FILTER_KEYWORD_COMPANY_NAME"}
          pagination={{
            pageSize: maxResultCount,
            total: tableData === undefined ? 0 : tableData.totalCount,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            className=" "
            rowKey={(record) => record.id}
            columns={columns}
            pagination={false}
            loading={isLoading}
            dataSource={tableData?.items ?? []}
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

export default withRouter(BussinessTarget)
