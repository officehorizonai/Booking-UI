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
import { renderDotActive } from "@lib/helper"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import WfCustomFieldDetailModal from "./wfCustomFieldModal"
import WfCustomFieldStore from "@stores/workflow/wfCustomFieldStore"
interface IProps {
  wfCustomFieldStore: WfCustomFieldStore
  moduleId?: number
}

const WfCustomField = inject(Stores.WfCustomFieldStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [roleId, setRoleId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.wfCustomFieldStore.getAll({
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
        setRoleId(id)
        setModalVisible(true)
      } else {
        setRoleId(undefined)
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
        title: L("FEEDBACK_CONFIG_CUSTOMFIELD_NAME"),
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
        title: L(""),
        dataIndex: "isActive",
        key: "isActive",

        render: (text, item) => <></>,
      },
    ]

    const {
      wfCustomFieldStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"FEEDBACK_CONFIG_CUSTOMFIELD_FILTER_KEYWORD"}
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
        <WfCustomFieldDetailModal
          visible={modalVisible}
          onCancel={() => setModalVisible(false)}
          moduleId={props.moduleId}
          id={roleId}
          onOk={getAll}
        />
      </>
    )
  })
)
export default withRouter(WfCustomField)
