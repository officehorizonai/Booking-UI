import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Table } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { renderDate } from "@lib/helper"
import { useState, useEffect } from "react"
import AppDataStore from "@stores/appDataStore"
import InvitationStore from "@stores/invitationStore/invitationStore"
import { CalendarOutlined } from "@ant-design/icons"
interface IProps {
  invitationStore: InvitationStore
  appDataStore: AppDataStore
}

const Invitation = inject(
  Stores.InvitationStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    // const [modalVisible, setModalVisible] = useState(false)
    // const [contactId, setContactId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.invitationStore.getAll({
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
      // if (id) {
      //   setContactId(id)
      //   setModalVisible(true)
      // } else {
      //   setContactId(undefined)
      //   setModalVisible(true)
      // }
    }

    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }
    const columns = gettColumns({
      title: L("INVITATION_LIST_BOOKING_INFO"),
      dataIndex: "booking",
      key: "booking",
      fixed: "left",
      ellipsis: false,
      render: (booking: any, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => gotoDetail(item.id)}>
            <a className="link-text-table text-semi-bold">
              {L("INVITATION_LIST_BOOKING_ID")}: {booking?.id}
            </a>
            <span title={L("BOOKING_LIST_BOOKING_DATE")}>
              <CalendarOutlined /> {renderDate(booking?.expiredDate)}
            </span>
          </div>
        </div>
      ),
    })

    const {
      invitationStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          multiActionComponent={
            rowSelection?.selectedRowKeys?.length > 0 && (
              <div className="flex gap-1"></div>
            )
          }
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"INVITATION_LIST_FILTER_KEYWORD"}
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
      </>
    )
  })
)
export default withRouter(Invitation)
