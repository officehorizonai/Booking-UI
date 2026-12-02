import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Dropdown, Table } from "antd"
import { L, LNotification } from "@lib/abpUtility"
import CustomerDetailModal from "./components/detail"

import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { renderDotActive } from "@lib/helper"
import Overview from "@components/Overview/overview"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import AppDataStore from "@stores/appDataStore"
import UnitStore from "@stores/projects/unitStore"
import { ModuleEnum } from "@lib/enum"
interface IProps {
  unitStore: UnitStore
  appDataStore: AppDataStore
}

const Units = inject(
  Stores.UnitStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState({ isActive: true })
    const [modalVisible, setModalVisible] = useState(false)
    const [contactId, setContactId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.unitStore.getAll({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const handleFilterChange = async (filters) => {
      setFilters(filters)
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
          await props.unitStore.activateOrDeactivate(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
        },
      })
    }

    const columns = gettColumns(
      {
        title: L("UNIT_LIST_UNIT_CODE"),
        dataIndex: "fullUnitCode",
        key: "fullUnitCode",
        fixed: "left",
        render: (fullUnitCode: string, item: any) => (
          <div className="action-column">
            <div className="data-area" onClick={() => gotoDetail(item.id)}>
              <a className="link-text-table">
                {renderDotActive(item.isActive)} {fullUnitCode ?? "--"}
              </a>
            </div>
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  {
                    key: "active",
                    label: L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                    onClick: () =>
                      activateOrDeactivate(item.id, !item.isActive),
                  },
                ].filter(Boolean),
              }}
              placement="bottomLeft"
            >
              <MoreOutlined className="custom-icon-more-action-row" />
            </Dropdown>
          </div>
        ),
      },
      props.appDataStore?.sources ?? []
    )

    const {
      unitStore: { tableData },
    } = props
    return (
      <>
        <Overview />
        <DataTable
          filterMasterModule={ModuleEnum.UNIT}
          // onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={handleFilterChange}
          searchPlaceholder={"UNIT_LIST_FILTER_KEYWORD"}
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
            loading={false}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <CustomerDetailModal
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
export default withRouter(Units)
