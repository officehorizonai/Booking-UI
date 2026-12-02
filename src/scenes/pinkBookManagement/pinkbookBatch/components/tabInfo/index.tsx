import React, { useState } from "react"

import { Col, Row, Table } from "antd"

import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"
import gettColumns from "./columns"

import _ from "lodash"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { HomeOutlined } from "@ant-design/icons"
import FilterSelect from "@components/Filter/FilterSelect"
import FilterRangePicker from "@components/Filter/FilterRangePicker"

interface ICustomerFormProps {
  appDataStore: AppDataStore
  id: any
  isEdit: boolean
  formRef: any
  visible: boolean
  detailData: any
}

const ContactDetail = inject(Stores.AppDataStore)(
  observer((props: ICustomerFormProps) => {
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [filters, setFilters] = useState<any>(undefined)

    const initData = async () => {
      console.log(filters)
    }

    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })
    }

    const filterComponent = (
      <Row gutter={[8, 8]}>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            options={[]}
            placeholder={L("PINKBOOK_FILTER_LAST_DEBT")}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            options={[]}
            placeholder={L("PINKBOOK_FILTER_REGISTRATION_FEE")}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            options={[]}
            placeholder={L("PINKBOOK_FILTER_PINKBOOK_FEE")}
          />
        </Col>

        <Col sm={{ span: 6 }}>
          <FilterSelect
            options={[]}
            placeholder={L("PINKBOOK_FILTER_INSPECTION_FEE")}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            options={[]}
            placeholder={L("PINKBOOK_FILTER_LAND_INFOMATION_FEE")}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            options={[]}
            placeholder={L("PINKBOOK_FILTER_BOOK_STATUS")}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterRangePicker />
        </Col>
      </Row>
    )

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
    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }
    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }
    const {} = props
    return (
      <>
        <DataTable
          filterComponent={filterComponent}
          onRefresh={initData}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"PINKBOOK_LIST_FILTER_KEYWORD"}
          title={L("PINKBOOK_LIST_LIST_PRODUCT_ELIGIBLE_FOR_BOOK_ISSUANCE")}
        >
          <Table
            size="middle"
            rowKey="id"
            columns={columns}
            rowSelection={rowSelection}
            dataSource={fakeData}
            loading={false}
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

export default withRouter(ContactDetail)
const fakeData = [
  {
    id: "1",
    pinkBookBatch: { name: "B-08-01" },
    contract: {
      code: "MD-12345",
      unit: {
        unitName: "B-08-01",
        project: {
          projectName: "The 9 Stella",
        },
      },
      booking: {
        customers: [
          {
            fullName: "Hà Quang Hùng",
            phoneNumber: "0934xxxxxx",
            id: 11,
          },
        ],
      },
    },
    handoverDate: "2024-12-24T12:30:00",
    isCompletedBookFee: true,
    isCompletedCheckingFee: true,
    isCompletedLandFee: false,
    isCompletedLastDeposit: true,
    isCompletedRegistrationFee: false,
    status: { name: "Đang thực hiện" },
  },
  {
    id: "2",
    pinkBookBatch: { name: "B-08-01" },
    contract: {
      code: "MD-12345",
      unit: {
        unitName: "B-08-01",
        project: {
          projectName: "The 9 Stella",
        },
      },
      booking: {
        customers: [
          {
            fullName: "Hà Quang Hùng",
            phoneNumber: "0934xxxxxx",
            id: 32,
          },
        ],
      },
    },
    handoverDate: "2024-12-24T12:30:00",
    isCompletedBookFee: false,
    isCompletedCheckingFee: false,
    isCompletedLandFee: false,
    isCompletedLastDeposit: false,
    isCompletedRegistrationFee: false,
    status: { name: "Đang thực hiện" },
  },
  // Thêm các bản ghi khác tương tự nếu cần
]
