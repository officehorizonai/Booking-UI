import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import { Table } from "antd"
import { inject, observer } from "mobx-react"
import ContractEventFlowDetailModal from "./components/detail"

import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
import withRouter from "@components/Layout/Router/withRouter"
import AppConsts from "@lib/appconst"
import { StatusTag } from "@lib/helper"
import ApprovalStore from "@stores/approval/approvalStore"
import Stores from "@stores/storeIdentifier"
import { ColumnsType } from "antd/lib/table"
import { useEffect, useState } from "react"

const { align } = AppConsts
interface IProps {
  approvalStore: ApprovalStore
}

const ContractEventFlow = inject(Stores.ApprovalStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)

    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [maxResultCount, skipCount])

    const getAll = async () => {
      await props.approvalStore.getAllConfig({
        maxResultCount,
        skipCount,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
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

    const columns: ColumnsType = [
      {
        title: L("CONTRACT_EVENT_FLOW_LIST_DISPLAY_NAME"),
        dataIndex: "requestType",
        key: "requestType",
        ellipsis: false,
        render: (name: string, item: any) => (
          <div className="action-column">
            <div className="data-area" onClick={() => gotoDetail(item.id)}>
              <a className="link-text-table">
                {L("CONTRACT_TYPE_NAME_ENUM_" + name)}
              </a>
            </div>
          </div>
        ),
      },
      {
        title: L("CONTRACT_EVENT_FLOW_NUMBER_LEVEL_APPROVE"),
        dataIndex: "totalSteps",
        key: "totalSteps",
        ellipsis: false,

        align: align.left,

        render: (totalSteps: string) => <StatusTag value={totalSteps} />,
      },
      SystemHistoryColumn,
    ]

    const {
      approvalStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          onRefresh={getAll}
          pagination={{
            pageSize: maxResultCount,
            total: tableData.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            dataSource={tableData.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <ContractEventFlowDetailModal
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
export default withRouter(ContractEventFlow)
