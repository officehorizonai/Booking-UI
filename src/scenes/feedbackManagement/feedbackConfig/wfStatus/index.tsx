import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import { Dropdown, Table } from "antd"
import { L, LNotification } from "@lib/abpUtility"

import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { renderDotActive, StatusTag } from "@lib/helper"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import WfStatusStore from "@stores/workflow/wfStatusStore"
import WfStatusDetailModal from "./wfStatusModal"
interface IProps {
  wfStatusStore: WfStatusStore
  moduleId?: number
}

const WfStatus = inject(Stores.WfStatusStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.wfStatusStore.getAll({
        maxResultCount: maxResultCount,
        skipCount: skipCount,
        moduleId: props.moduleId,
        ...filters,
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

    const activateOrDeactivate = async (id: number, isActive) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {isActive ? <RollbackOutlined /> : <DeleteOutlined />}
          </div>
        ),
        content: LNotification(
          isActive
            ? "DO_YOU_WANT_TO_ACTIVATE_THIS_ITEM"
            : "DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"
        ),
        onOk: async () => {
          //   await props.feedbackStore.activateOrDeactivate(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = [
      {
        title: L("FEEDBACK_CONFIG_STATUS_NAME"),
        dataIndex: "name",
        key: "name",
        ellipsis: false,
        render: (name: any, item: any) => (
          <div className="action-column">
            <div className="data-area" onClick={() => gotoDetail(item.id)}>
              <a className="link-text-table">
                {renderDotActive(item.isActive)} {name}
              </a>
            </div>
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  {
                    key: "active",
                    label: L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                    onClick: () =>
                      activateOrDeactivate(item.id, !item.isActive),
                  },
                ].filter(Boolean),
              }}
              placement="bottomLeft"
            >
              <MoreOutlined className="custom-icon-more-action-row" />
            </Dropdown>
          </div>
        ),
      },

      {
        title: L("FEEDBACK_CONFIG_STATUS_STATUS"),
        dataIndex: "isActive",
        key: "isActive",

        render: (text, item) => (
          <div className="flex gap-2">
            {item.isActive && (
              <StatusTag value={L("ACTIVE")} backgroundColor={"#2db7f5"} />
            )}
            {item.isAdjustEscalationCompleteTime && (
              <StatusTag
                value={L("ADJUST_SLA_COMPLETION_TIME")}
                backgroundColor={"#000000"}
              />
            )}
            {item.isFirstResponse && (
              <StatusTag
                value={L("1_ST_RESPONSE")}
                backgroundColor={"#DA3B01"}
              />
            )}
            {item.isIssueClosed && (
              <StatusTag
                value={L("ISSUE_CLOSED")}
                backgroundColor={"#B2B2B2"}
              />
            )}
            {item.isSkipEscalationNotification && (
              <StatusTag
                value={L("SKIP_ESCALATION_NOTIFICATION")}
                backgroundColor={"#FFB64D"}
              />
            )}
          </div>
        ),
      },
    ]

    const {
      wfStatusStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"FEEDBACK_CONFIG_STATUS_FILTER_KEYWORD"}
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
        <WfStatusDetailModal
          visible={modalVisible}
          onCancel={() => setModalVisible(false)}
          id={entityId}
          moduleId={props.moduleId}
          onOk={getAll}
        />
      </>
    )
  })
)
export default withRouter(WfStatus)
