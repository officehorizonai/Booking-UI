import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import { Dropdown, Table } from "antd"
import { isGranted, L, LNotification } from "@lib/abpUtility"

import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { appPermissions } from "@lib/appconst"
import { renderDotActive } from "@lib/helper"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import WfPriorityDetailModal from "./wfPriorityModal"
import WfPriorityStore from "@stores/workflow/wfPriorityStore"
interface IProps {
  wfPriorityStore: WfPriorityStore
  moduleId?: number
}

const WfPriority = inject(Stores.WfPriorityStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [statusId, setStatusId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.wfPriorityStore.getAll({
        maxResultCount: maxResultCount,
        skipCount: skipCount,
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
        setStatusId(id)
        setModalVisible(true)
      } else {
        setStatusId(undefined)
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
        title: L("FEEDBACK_CONFIG_PRIORITY_NAME"),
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
                  isGranted(appPermissions.contact.delete)
                    ? {
                        key: "active",
                        label: L(
                          item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"
                        ),
                        onClick: () =>
                          activateOrDeactivate(item.id, !item.isActive),
                      }
                    : null,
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
        title: L(""),
        dataIndex: "isActive",
        key: "isActive",

        render: (text, item) => <></>,
      },
    ]

    const {
      wfPriorityStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"FEEDBACK_CONFIG_PRIORITY_FILTER_KEYWORD"}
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
        <WfPriorityDetailModal
          visible={modalVisible}
          onCancel={() => setModalVisible(false)}
          id={statusId}
          moduleId={props.moduleId}
          onOk={getAll}
        />
      </>
    )
  })
)
export default withRouter(WfPriority)
