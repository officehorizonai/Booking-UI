import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Button, Table } from "antd"
import { L } from "@lib/abpUtility"
import { DeleteOutlined, HomeOutlined } from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import Overview from "@components/Overview/overview"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import PinkBookStore from "@stores/pinkBook/pinkBookStore"
interface IProps {
  pinkBookStore: PinkBookStore
}

const PinkbookList = inject(Stores.PinkBookStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.pinkBookStore.getAll({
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

    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const bulkDelete = async (ids) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            <DeleteOutlined style={{ color: "red" }} />
            {L("PINKBOOK_MULTI_ROW_ACTION_BULK_DELETE")}
          </div>
        ),
        content: L("PINKBOOK_MULTI_ROW_ACTION_CONFIRM_BULK_DELETE_CUSTOMERS"),
        onOk: async () => {
          await props.pinkBookStore.bulkDeleteBatch(ids)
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
      title: L("PINKBOOK_LIST_PRODUCT"),
      dataIndex: "unit",
      key: "unit",
      fixed: "left",
      render: (unit, item) => (
        <div className="flex column">
          <strong>{item?.contract?.unit?.project?.projectName}</strong>
          <span>
            <HomeOutlined /> {item?.contract?.unit?.unitName}
          </span>
        </div>
      ),
    })

    const {
      pinkBookStore: { tableData, isLoading },
    } = props
    return (
      <>
        <Overview />
        <DataTable
          multiActionComponent={
            rowSelection?.selectedRowKeys?.length > 0 && (
              <div className="flex gap-1">
                <Button
                  onClick={() => bulkDelete(selectedRowKeys)}
                  icon={<DeleteOutlined />}
                  title={L("PINKBOOK_MULTI_ROW_ACTION_BULK_DELETE")}
                />
              </div>
            )
          }
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"PINKBOOK_LIST_FILTER_KEYWORD"}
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
export default withRouter(PinkbookList)
