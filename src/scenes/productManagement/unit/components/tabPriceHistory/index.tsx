import * as React from "react"
import { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import { Row, Table } from "antd"
// import FileUploadWrap from "@components/FileUpload/FileUploadCRM";
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import UnitStore from "@stores/projects/unitStore"
import { formatNumber, renderDate } from "@lib/helper"
import FilterRangePicker from "@components/Filter/FilterRangePicker"
import dayjs from "dayjs"

export interface IActivityProps {
  unitId: any
  unitStore: UnitStore
  tabKey?: any
  tabSelected?: any
}

const TabPriceHistory: React.FC<IActivityProps> = inject(Stores.UnitStore)(
  observer(({ unitId, tabSelected, unitStore, ...props }) => {
    const [filters, setFilters] = useState<any>({})

    useEffect(() => {
      if (tabSelected === props.tabKey) {
        getAll()
      }
      console.log(filters)
    }, [unitId, tabSelected, filters])

    const getAll = async () => {
      unitStore.getListUnitPricingHistory({ ...filters, unitId })
    }
    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })
    }
    const columns = [
      {
        title: L("PRICE_HISTORY_TIME_RANGE"),
        dataIndex: "approvalDate",
        key: "approvalDate",
        render: renderDate,
      },
      {
        title: L("PRICE_HISTORY_ORIGINAL_PRICE"),
        dataIndex: "oldPrice",
        key: "oldPrice",
        render: (oldPrice) => <>{formatNumber(oldPrice)}</>,
      },
      {
        title: L("PRICE_HISTORY_SELLING_PRICE_EXCLUDE_VAT"),
        dataIndex: "price",
        key: "price",
        render: (price) => <>{formatNumber(price)}</>,
      },
      {
        title: L("PRICE_HISTORY_SELLING_PRICE_INCLUDE_VAT"),
        dataIndex: "priceIncludeVat",
        key: "priceIncludeVat",
        render: (priceIncludeVat) => <>{formatNumber(priceIncludeVat)}</>,
      },
      {
        title: L("PRICE_HISTORY_UNIT_PRICE_GFA"),
        dataIndex: "gfaPricePerSquareMeter",
        key: "gfaPricePerSquareMeter",
        render: (unitPrice) => <>{formatNumber(unitPrice)}</>,
      },
      {
        title: L("PRICE_HISTORY_UNIT_PRICE_NFA"),
        dataIndex: "nfaPricePerSquareMeter",
        key: "nfaPricePerSquareMeter",
        render: (unitPrice) => <>{formatNumber(unitPrice)}</>,
      },
    ]
    const { listUnitPricing, isLoading } = unitStore
    return (
      <>
        <DataTable
          onRefresh={getAll}
          multiActionComponent={
            <Row gutter={[4, 8]}>
              <FilterRangePicker
                onChange={(value) =>
                  handleFilterChange({
                    startDate: dayjs(value[0]).toJSON(),
                    endDate: dayjs(value[1]).toJSON(),
                  })
                }
              />
            </Row>
          }
        >
          <Table
            size="middle"
            loading={isLoading}
            className=""
            rowKey={(record) => ""}
            columns={columns}
            pagination={false}
            dataSource={listUnitPricing}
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

export default withRouter(TabPriceHistory)
