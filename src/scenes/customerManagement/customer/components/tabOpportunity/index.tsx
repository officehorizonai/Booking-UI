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
import ModalCreate from "./modalCreate"

export interface IActivityProps {
  inquiryId: any
  customerId: any
  unitId: any
  inquiryStore: InquiryStore
  tabKey?: any
  tabSelected?: any
}

const TabOpportunity: React.FC<IActivityProps> = inject(Stores.InquiryStore)(
  observer(
    ({
      inquiryId,
      customerId,
      unitId,
      tabSelected,
      inquiryStore,
      ...props
    }) => {
      const [maxResultCount, setMaxResultCount] = useState(10)
      const [skipCount, setSkipCount] = useState(0)
      const [modalVisible, setModalVisible] = useState<boolean>(false)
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
      }, [inquiryId, customerId, unitId, tabSelected])

      const getAll = async () => {
        await inquiryStore.getAll({
          inquiryId,
          customerId,
          unitId,
          maxResultCount: maxResultCount,
          skipCount: skipCount,
          ...filters,
        })
      }

      const columns = [
        {
          title: L("OPPORTUNITY_TABLE_NAME"),
          dataIndex: "inquiryName",
          ellipsis: false,
          key: "inquiryName",
          render: (name) => <>{name}</>,
        },
        {
          title: L("OPPORTUNITY_STATUS"),
          dataIndex: "status",
          ellipsis: false,
          key: "statusDetail",
          render: (status) => <Tag>{status?.name}</Tag>,
        },
        {
          title: L("OPPORTUNITY_SUB_STATUS"),
          dataIndex: "statusDetail",
          ellipsis: false,
          key: "statusDetail",
          render: (statusDetail) => <Tag>{statusDetail?.name}</Tag>,
        },
        {
          title: L("OPPORTUNITY_BUSINESS_EMPLOYEE"),
          dataIndex: "staff",
          ellipsis: false,
          key: "staff",
          render: (staff) => <>{staff?.displayName}</>,
        },
        {
          title: L("OPPORTUNITY_AGENCY"),
          dataIndex: "agencyMaster",
          ellipsis: false,
          key: "agencyMaster",
          render: (agencyMaster) => <>{agencyMaster?.name}</>,
        },
        {
          title: L("OPPORTUNITY_DESCRIPTION"),
          dataIndex: "description",
          ellipsis: true,
          width: 300,
          key: "description",
          render: (description) => <>{description}</>,
        },
      ]

      return (
        <>
          <DataTable
            onRefresh={getAll}
            onCreate={() => setModalVisible(true)}
            pagination={{
              pageSize: maxResultCount,
              total: inquiryStore.pageResult?.totalCount ?? 0,
              onChange: handleTableChange,
            }}
          >
            <Table
              size="middle"
              loading={inquiryStore.isLoading}
              className=""
              rowKey={(record) => record?.id ?? ""}
              columns={columns}
              pagination={false}
              dataSource={inquiryStore.pageResult?.items ?? []}
              scroll={{
                x: "max-content",
                scrollToFirstRowOnChange: true,
              }}
            />
          </DataTable>
          <ModalCreate
            onCancel={() => setModalVisible(false)}
            onOk={() => getAll()}
            customerId={customerId}
            visible={modalVisible}
          />
        </>
      )
    }
  )
)

export default withRouter(TabOpportunity)
