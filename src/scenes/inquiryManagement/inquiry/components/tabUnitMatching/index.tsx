import gettColumns from "./column"

import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import { Button, Table } from "antd"
import DataTable from "@components/DataTable"
import Stores from "@stores/storeIdentifier"
import UnitStore from "@stores/projects/unitStore"
import withRouter from "@components/Layout/Router/withRouter"
import { renderDotActive } from "@lib/helper"
import React, { useEffect, useState } from "react"
import { FolderAddOutlined } from "@ant-design/icons"
interface IProps {
  history: any
  inquiryId: any
  unitStore: UnitStore
  visible: boolean
}

const UnitMatching: React.FC<IProps> = inject(Stores.UnitStore)(
  observer(({ unitStore, inquiryId, visible, ...props }) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState({ isActive: true })
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])

    const getAll = async () => {
      await unitStore.getAllUnitMatchingInquiry({
        inquiryId,
        maxResultCount,
        skipCount,
        ...filters,
      })
    }

    useEffect(() => {
      getAll()
    }, [maxResultCount, skipCount, filters, inquiryId])

    useEffect(() => {
      if (visible) {
        getAll()
      }
    }, [visible])

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const handleFilterChange = async (newFilters: any) => {
      setFilters(newFilters)
    }

    const onSelectChange = (newSelectedRowKeys: any[]) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys,
      columnWidth: 40,
      hideSelectAll: true,
    }

    const { isLoading, listUnitByInquiry } = unitStore

    const columns = gettColumns({
      title: L("UNIT_MATCHING_UNIT_NAME"),
      dataIndex: "unitName",
      key: "unitName",
      fixed: "left",
      ellipsis: false,
      render: (unitName: string, item: any) => (
        <div className="flex gap-1">
          {renderDotActive(item.isActive)}
          {unitName}
        </div>
      ),
    })

    return (
      <>
        <DataTable
          handleSearch={handleFilterChange}
          onRefresh={getAll}
          searchPlaceholder={"UNIT_MATCHING_FILTER_KEYWORD"}
          multiActionComponent={
            rowSelection?.selectedRowKeys?.length > 0 && (
              <div className="flex gap-1">
                <Button
                  icon={<FolderAddOutlined />}
                  title={L(
                    "UNIT_MATCHING_FILTER_KEYWORD_ROW_ACTION_CREATE_PROPOSAL"
                  )}
                />
              </div>
            )
          }
          pagination={{
            pageSize: maxResultCount,
            total: listUnitByInquiry?.totalCount || 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey="id"
            columns={columns}
            loading={isLoading}
            pagination={false}
            rowSelection={rowSelection}
            dataSource={listUnitByInquiry?.items || []}
            scroll={{
              x: 1000,
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
      </>
    )
  })
)

export default withRouter(UnitMatching)
