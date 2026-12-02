import * as React from "react"
import { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import { Table, Tag } from "antd"
// import FileUploadWrap from "@components/FileUpload/FileUploadCRM";
import withRouter from "@components/Layout/Router/withRouter"
import InquiryStore from "@stores/communication/inquiryStore"
import Stores from "@stores/storeIdentifier"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"

export interface IActivityProps {
  unitId: any
  inquiryStore: InquiryStore
  tabKey?: any
  tabSelected?: any
}

const TabRelatedCart: React.FC<IActivityProps> = inject(Stores.InquiryStore)(
  observer(({ unitId, tabSelected, inquiryStore, ...props }) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState({ isActive: true })

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
      getAll()
    }

    const handleFilterChange = async (filters) => {
      setFilters(filters)
      getAll()
    }

    useEffect(() => {
      if (tabSelected === props.tabKey) {
        handleFilterChange({ isActive: true })
      }
    }, [unitId, tabSelected])

    const getAll = async () => {
      console.log(skipCount, filters)
    }

    const columns = [
      {
        title: L("RELATED_CART_CART_CODE"),
        dataIndex: "cartCode",
        ellipsis: false,
        key: "cartCode",
        render: (name) => <>{name}</>,
      },
      {
        title: L("RELATED_CART_CART_NAME"),
        dataIndex: "cartName",
        ellipsis: false,
        key: "cartName",
        render: (cartName) => <Tag>{cartName}</Tag>,
      },
      {
        title: L("RELATED_CART_NUMBER_PRODUCT"),
        dataIndex: "productNum",
        ellipsis: false,
        key: "productNum",
        render: (productNum) => <Tag>{productNum}</Tag>,
      },
    ]

    return (
      <>
        <DataTable
          onRefresh={getAll}
          pagination={{
            pageSize: maxResultCount,
            total: 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            loading={inquiryStore.isLoading}
            className=""
            rowKey={(record) => ""}
            columns={columns}
            pagination={false}
            dataSource={[]}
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

export default withRouter(TabRelatedCart)
