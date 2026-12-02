import React, { useEffect, useState } from "react"
import { Card, Table } from "antd"
import { L } from "@lib/abpUtility"
import { renderDateTime, renderIsActive } from "@lib/helper"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"
import FeeTypeDetailModal from "./FeeTypeDetailModal/FeeTypeDetailModal"
import FeeTypeStore from "@stores/feeType/FeeTypeStore"
import DataTable from "@components/DataTable"
import { FeeTypeTypeEnum, getOptionsFromEnum } from "@lib/enum"

const FeeTypeTypeOption = getOptionsFromEnum(FeeTypeTypeEnum)

interface IProps {
  feeTypeStore: FeeTypeStore
}

const FeeType: React.FC<IProps> = inject(Stores.FeeTypeStore)(
  observer(({ feeTypeStore }) => {
    const [isShowModalCreate, setIsShowModalCreate] = useState(false)
    const [filters, setFilters] = useState<any>(undefined)
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [idDetail, setIdDetail] = useState(undefined)
    useEffect(() => {
      getDataFeeType()
    }, [filters, maxResultCount, skipCount])

    useEffect(() => {
      getAllFeeVariable()
    }, [])

    const getAllFeeVariable = async () => {
      await feeTypeStore.getAllFeeVariable()
    }

    const getDataFeeType = async () => {
      await feeTypeStore.getAll({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const onShowDetail = (id) => {
      if (id) {
        setIdDetail(id)
      } else {
        setIdDetail(undefined)
      }

      setIsShowModalCreate(true)
    }

    const onCloseModalCreate = () => {
      setIsShowModalCreate(false)
      setIdDetail(undefined)
    }

    const handleFilterChange = async (newFilter) => {
      console.log("newFilter", newFilter)
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })

      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const columns: any[] = [
      {
        title: L("MASTER_DATA_FEE_TYPE_ID"),
        dataIndex: "id",
        key: "id",
        width: 60,
        render: (id) => <span onClick={() => onShowDetail(id)}>{id}</span>,
      },

      {
        title: L("MASTER_DATA_FEE_TYPE_NAME"),
        dataIndex: "name",
        key: "name",
        width: 180,
        render: (text, record) => (
          <span
            className="text-truncate-3"
            onClick={() => onShowDetail(record?.id)}
          >
            {text ?? "-"}
          </span>
        ),
      },
      {
        title: L("MASTER_DATA_FEE_TYPE_LOAI_PHI"),
        dataIndex: "type",
        key: "type",
        width: 120,
        render: (type, record) => (
          <span className="text-truncate-3">
            {FeeTypeTypeOption.find((item) => item?.id === type)?.label}
          </span>
        ),
      },

      {
        title: L("MASTER_DATA_FEE_TYPE_TRANG_THAI"),
        dataIndex: "isActive",
        key: "isActive",
        width: 150,
        render: renderIsActive,
      },
      {
        title: L("MASTER_DATA_FEE_TYPE_CREATED_BY"),
        dataIndex: "creatorUser",
        key: "creatorUser",
        width: 100,
        render: (creatorUser) => <span>{creatorUser?.displayName}</span>,
      },
      {
        title: L("MASTER_DATA_FEE_TYPE_CREATED_AT"),
        dataIndex: "creationTime",
        key: "creationTime",
        width: 100,
        render: renderDateTime,
      },
    ]

    const { isLoading, tableData } = feeTypeStore

    return (
      <>
        <Card>
          <DataTable
            onCreate={() => onShowDetail(undefined)}
            onRefresh={getDataFeeType}
            searchPlaceholder={"HOLIDAY_LIST_FILTER_KEYWORD"}
            handleSearch={(val) => handleFilterChange(val)}
            pagination={{
              pageSize: maxResultCount,
              total: tableData?.totalCount ?? 0,
              onChange: handleTableChange,
            }}
          >
            <Table
              size="middle"
              // rowKey={(record) => record?.id}
              columns={columns}
              dataSource={tableData?.items ?? []}
              loading={isLoading}
              pagination={false}
              scroll={{
                x: "max-content",
                scrollToFirstRowOnChange: true,
                y: "calc(100vh - 300px)",
              }}
            />
          </DataTable>
        </Card>

        <FeeTypeDetailModal
          idDetail={idDetail}
          isOpen={isShowModalCreate}
          onClose={onCloseModalCreate}
          onOk={() => {
            onCloseModalCreate()
            getDataFeeType()
          }}
        />
      </>
    )
  })
)

export default withRouter(FeeType)
