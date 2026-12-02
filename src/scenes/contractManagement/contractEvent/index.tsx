import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Table } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { useState, useEffect } from "react"
import ContractEventModal from "./components/detail"
import ContractEventStore from "@stores/contract/contractEventStore"

interface IProps {
  contractEventStore: ContractEventStore
  tabKey: any
  tabSelected: any
}

const ContractEvent = inject(Stores.ContractEventStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)
    const [type, setType] = useState<any>(undefined)

    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
        getAll()
      }
    }, [props.tabSelected])

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.contractEventStore.getAll({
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

    const gotoDetail = async (type, id?) => {
      setEntityId(id)
      setType(type)
      setModalVisible(true)
    }

    const columns = gettColumns({
      title: L("CONTRACT_EVENT_LIST_CONTRACT_CODE"),
      dataIndex: "contractCode",
      key: "contractCode",
      fixed: "left",
      ellipsis: false,
      render: (code: string, item: any) => (
        <div className="action-column">
          <div
            className="data-area"
            onClick={() => gotoDetail(item.type, item.id)}
          >
            <a className="link-text-table">{item?.contract?.code}</a>
          </div>
        </div>
      ),
    })

    const {
      contractEventStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          multiActionComponent={false}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"CONTRACT_EVENT_LIST_FILTER_KEYWORD"}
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
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <ContractEventModal
          id={entityId}
          visible={modalVisible}
          type={type}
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
export default withRouter(ContractEvent)
