import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Button, Dropdown, Table } from "antd"
import { L, LNotification } from "@lib/abpUtility"
import SaleEventDetailModal from "./components/detail"
import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { renderDotActive } from "@lib/helper"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import AppDataStore from "@stores/appDataStore"
import SaleEventStore from "@stores/saleEvent/saleEventStore"
import { ModuleEnum } from "@lib/enum"
interface IProps {
  saleEventStore: SaleEventStore
  appDataStore: AppDataStore
}

const SalesEvent = inject(
  Stores.SaleEventStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [modalVisible, setModalVisible] = useState(false)
    const [contactId, setContactId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.saleEventStore.getAll({
        ...filters,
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

    const gotoDetail = async (id?) => {
      if (id) {
        setContactId(id)
        setModalVisible(true)
      } else {
        setContactId(undefined)
        setModalVisible(true)
      }
    }

    const activateOrDeactivate = async (id: number, isActive) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {isActive ? <RollbackOutlined /> : <DeleteOutlined />}
          </div>
        ),
        content: LNotification(
          isActive
            ? "DO_YOU_WANT_TO_ACTIVATE_THIS_ITEM"
            : "DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"
        ),
        onOk: async () => {
          await props.saleEventStore.active(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }
    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const bulkDelete = async (ids) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            <DeleteOutlined style={{ color: "red" }} />
            {L("SALE_EVENT_MULTI_ROW_ACTION_BULK_DELETE")}
          </div>
        ),
        content: L("SALE_EVENT_MULTI_ROW_ACTION_CONFIRM_BULK_DELETE_CUSTOMERS"),
        onOk: async () => {
          await props.saleEventStore.bulkActive(ids)
          onSelectChange([])
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
        },
      })
    }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }
    const columns = gettColumns({
      title: L("SALE_EVENT_LIST_DISPLAY_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => gotoDetail(item.id)}>
            <a className="link-text-table">
              {renderDotActive(item.isActive)} {name}
            </a>
          </div>
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                {
                  key: "active",
                  label: L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                  onClick: () => activateOrDeactivate(item.id, !item.isActive),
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
      saleEventStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          filterMasterModule={ModuleEnum.BOOKING_INVITATION}
          multiActionComponent={
            rowSelection?.selectedRowKeys?.length > 0 && (
              <div className="flex gap-1">
                <Button
                  onClick={() => bulkDelete(selectedRowKeys)}
                  icon={<DeleteOutlined />}
                  title={L("SALE_EVENT_MULTI_ROW_ACTION_BULK_DELETE")}
                />
              </div>
            )
          }
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"SALE_EVENT_LIST_FILTER_KEYWORD"}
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
            rowSelection={rowSelection}
            dataSource={tableData?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <SaleEventDetailModal
          id={contactId}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
          }}
          onOk={() => {
            getAll()
          }}
        />
      </>
    )
  })
)
export default withRouter(SalesEvent)
