import DataTable from "@components/DataTable"
import { L, LNotification } from "@lib/abpUtility"
import HandoverStore from "@stores/handover/handoverStore"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import getColumns from "./components/column"
import Table from "antd/lib/table"
import DetailModal from "./components/detail"

import handoverService from "@services/handover/handoverService"
import { notifySuccess, renderDotActive } from "@lib/helper"
import { MoreOutlined } from "@ant-design/icons"
import { Dropdown } from "antd"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
type Props = {
  handoverStore: HandoverStore
}

const HandoverPlan = inject(Stores.HandoverStore)(
  observer((props: Props) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState({})

    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)
    useEffect(() => {
      getAll()
      setFilters({})
    }, [])

    const getAll = async () => {
      await props.handoverStore.getAllPlanHandover({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const gotoDetail = (id) => {
      if (id) {
        setEntityId(id)
        setModalVisible(true)
      } else {
        setEntityId(undefined)
        setModalVisible(true)
      }
    }

    const handlePublish = async (id) => {
      modalConfirm({
        title: LNotification("PUBLISH_CONFIRM_DESCRIPTION"),
        onOk: async () => {
          await handoverService.publishHandover({ id })
          notifySuccess(L("SUCCESSFULLY"), L("ITEM_PUBLISH_SUCCESSFULLY"))
        },
      })
    }
    const column = getColumns({
      title: L("HANDOVER_PLAN_LIST_TITLE"),
      dataIndex: "title",
      key: "title",

      render: (title: string, item: any) => {
        return (
          <div className="action-column">
            <div className="data-area" onClick={() => gotoDetail(item.id)}>
              <a className="link-text-table">
                {renderDotActive(item.isActive)} {title}
              </a>
            </div>
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  {
                    key: "public",
                    label: L("PUBLIC_PLAN_HOVER"),
                    onClick: () => handlePublish(item.id),
                  },
                ].filter(Boolean),
              }}
              placement="bottomLeft"
            >
              <MoreOutlined className="custom-icon-more-action-row" />
            </Dropdown>
          </div>
        )
      },
    })
    const {
      handoverStore: { planHandoverTableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          onRefresh={getAll}
          onCreate={() => gotoDetail(null)}
          pagination={{
            pageSize: maxResultCount,
            total: planHandoverTableData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            scroll={{ x: "max-content" }}
            rowKey="id"
            columns={column}
            pagination={false}
            loading={isLoading}
            dataSource={planHandoverTableData?.items ?? []}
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

export default withRouter(HandoverPlan)
