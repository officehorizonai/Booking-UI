import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Button, Dropdown, Table } from "antd"
import { L, LNotification } from "@lib/abpUtility"
import DetailModal from "./components/detail"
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
interface IProps {
  // contractStore: ContractStore
  tabKey: any
  tabSelected: any
}

const Contract = inject(Stores.ContractStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)

    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
      }
    }, [props.tabSelected])

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      // await props.contractStore.getAll({
      //   ...filters,
      //   maxResultCount,
      //   skipCount,
      // })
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
          // await props.contractStore.active(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }
    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const bulkDelete = async (ids) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            <DeleteOutlined style={{ color: "red" }} />
            {L("NOTIFICATION_MULTI_ROW_ACTION_BULK_DELETE")}
          </div>
        ),
        content: L(
          "NOTIFICATION_MULTI_ROW_ACTION_CONFIRM_BULK_DELETE_CONTRACT"
        ),
        onOk: async () => {
          // await props.contractStore.bulkActive(ids)
          onSelectChange([])
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
        },
      })
    }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }
    const columns = gettColumns({
      title: L("NOTIFICATION_LIST_TITLE"),
      dataIndex: "title",
      key: "title",
      fixed: "left",
      ellipsis: false,
      render: (title: string, item: any) => (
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
                  key: "active",
                  label: L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                  onClick: () => activateOrDeactivate(item.id, !item.isActive),
                },
              ].filter(Boolean),
            }}
            placement="bottomLeft"
          >
            <MoreOutlined className="custom-icon-more-action-row" />
          </Dropdown>
        </div>
      ),
    })

    const {
      // contractStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          multiActionComponent={
            rowSelection?.selectedRowKeys?.length > 0 && (
              <div className="flex gap-1">
                <Button
                  onClick={() => bulkDelete(selectedRowKeys)}
                  icon={<DeleteOutlined />}
                  title={L("NOTIFICATION_MULTI_ROW_ACTION_BULK_DELETE")}
                />
              </div>
            )
          }
          onCreate={() => gotoDetail()}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"NOTIFICATION_LIST_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total: 3,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey="id"
            columns={columns}
            rowSelection={rowSelection}
            dataSource={mockNotifications ?? []}
            loading={false}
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
export default withRouter(Contract)
const mockNotifications = [
  {
    id: 1,
    project: "The 9 Stellars",
    title: "Báo phí tháng 4/2025",
    template: "Thông báo phí",
    createDate: "12:30, 24/12/2025",
    sendDate: undefined,
    creator: "Huỳnh Quốc Huy",
    contractCount: 26,
    methods: {
      sms: 3,
      email: 2,

      smsSuccess: 1,
      emailSuccess: 1,
    },
    status: "Chờ gửi",
  },
  {
    id: 2,

    project: "The 9 Stellars",
    title: "Nhắc phí tháng 4/2025",
    template: "Nhắc đóng phí",
    createDate: "12:30, 24/12/2025",
    sendDate: "12:30, 25/12/2025",

    creator: "Huỳnh Quốc Huy",
    contractCount: 26,
    methods: {
      sms: 3,
      email: 2,

      smsSuccess: 3,
      emailSuccess: 1,
    },
    status: "Đã gửi",
  },
  {
    id: 3,

    project: "The 9 Stellars",
    title: "Nhắc phí tháng 4/2025",
    template: "Nhắc đóng phí",
    createDate: "12:30, 24/12/2025",
    sendDate: "12:30, 25/12/2025",
    creator: "Huỳnh Quốc Huy",
    contractCount: 26,
    methods: {
      sms: 1,
      email: 2,

      smsSuccess: 1,
      emailSuccess: 1,
    },
    status: "Đã gửi",
  },
  {
    id: 4,

    project: "The 9 Stellars",
    title: "Nhắc phí tháng 4/2025",
    template: "Nhắc đóng phí",
    createDate: "12:30, 24/12/2025",
    sendDate: "12:30, 25/12/2025",

    creator: "Huỳnh Quốc Huy",
    contractCount: 26,
    methods: {
      sms: 1,
      email: 2,

      smsSuccess: 1,
      emailSuccess: 1,
    },
    status: "Đã gửi",
  },
  {
    id: 5,

    project: "The 9 Stellars",
    title: "Nhắc phí tháng 4/2025",
    template: "Nhắc đóng phí",
    createDate: "12:30, 24/12/2025",
    sendDate: "12:30, 25/12/2025",

    creator: "Huỳnh Quốc Huy",
    contractCount: 26,
    methods: {
      sms: 1,
      email: 2,

      smsSuccess: 1,
      emailSuccess: 1,
    },
    status: "Đã gửi",
  },
  {
    id: 6,

    project: "The 9 Stellars",
    title: "Nhắc phí trễ hạn tháng 4/2025",
    template: "Nhắc trễ hạn",
    createDate: "12:30, 24/12/2025",
    creator: "Huỳnh Quốc Huy",
    contractCount: 26,
    methods: {
      sms: 5,
      email: 2,

      smsSuccess: 1,
      emailSuccess: 3,
    },
    status: "Nháp",
  },
]
