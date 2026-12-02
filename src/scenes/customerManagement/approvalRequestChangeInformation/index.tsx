import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Table } from "antd"
import { L } from "@lib/abpUtility"
import DetailModal from "./components/detail"
import { ReactComponent as ContractSign } from "@assets/icons/contract-sign.svg"

import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { useState, useEffect } from "react"
import ApprovalStore from "@stores/approval/approvalStore"
import { IconCustom } from "@components/Icon"
import { PhoneOutlined, SolutionOutlined } from "@ant-design/icons"

interface IProps {
  approvalStore: ApprovalStore

  tabKey?: any
  tabSelected?: any
}

const ApprovalRequestChangeInformation = inject(Stores.ApprovalStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)

    const [entityId, setEntityId] = useState<any>(undefined)

    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
        getAll()
      }
    }, [filters, maxResultCount, skipCount, props.tabSelected])

    const getAll = async () => {
      await props.approvalStore.getAllCustomerUpdateRequest({
        ...filters,
        maxResultCount,
        skipCount,
        isGetMyWaiting: true,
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
        setEntityId(id)
        setModalVisible(true)
      } else {
        setEntityId(undefined)
        setModalVisible(true)
      }
    }

    const columns = gettColumns({
      title: L("CUSTOMER_APPROVAL_REQUEST_CUSTOMER_NAME"),
      dataIndex: "customerName",
      key: "customerName",
      fixed: "left",
      ellipsis: false,
      render: (_, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => gotoDetail(item.id)}>
            <a className="link-text-table">
              <div className="flex column">
                <span className="text-semi-bold">
                  {IconCustom({
                    iconPath: ContractSign,
                    title: L("CONTRACT_SIGN"),
                  })}{" "}
                  {item?.data?.fullName}
                </span>
                <span className="ml-1">
                  <PhoneOutlined title={L("CUSTOMER_TITLE")} />{" "}
                  {
                    item?.data?.customerPhoneNumbers?.find(
                      (item) => item.isPrimary
                    )?.phoneNumber
                  }
                </span>
                <span className="ml-1">
                  <SolutionOutlined title={L("CUSTOMER_ID")} /> {item?.data?.id}
                </span>
              </div>
            </a>
          </div>
        </div>
      ),
    })

    const {
      approvalStore: { tableUpdateRequestData, isLoading },
    } = props
    return (
      <>
        <DataTable
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"CUSTOMER_APPROVAL_REQUEST_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total: tableUpdateRequestData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            dataSource={tableUpdateRequestData?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <DetailModal
          id={entityId}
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
export default withRouter(ApprovalRequestChangeInformation)
