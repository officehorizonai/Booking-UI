import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Dropdown, Table } from "antd"
import { L, LNotification } from "@lib/abpUtility"
import InquiryDetailModal from "./components/detail"

import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { renderDotActive } from "@lib/helper"
import Overview from "@components/Overview/overview"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import AppDataStore from "@stores/appDataStore"
import { ModuleEnum } from "@lib/enum"
import InquiryStore from "@stores/communication/inquiryStore"
interface IProps {
  inquiryStore: InquiryStore
  appDataStore: AppDataStore
}

const Inquiries = inject(
  Stores.InquiryStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [modalVisible, setModalVisible] = useState(false)
    const [inquiryId, setInquiryId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [])
    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.inquiryStore.getAll({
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

    const gotoDetail = async (id?) => {
      if (id) {
        setInquiryId(id)
        setModalVisible(true)
      } else {
        setInquiryId(undefined)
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
          await props.inquiryStore.activateOrDeactivate(id, isActive)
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

    // const merge = async () => {
    //   modalConfirm({
    //     title: (
    //       <div className="flex column center-items">
    //         <MergeOutlined />
    //         {L("INQUIRY_MULTI_ROW_ACTION_MERGE_INQUIRY")}
    //       </div>
    //     ),
    //     content: L("INQUIRY_MULTI_ROW_ACTION_CONFIRM_MERGE_INQUIRY_CONTENT"),
    //     onOk: async () => {
    //       handleTableChange({
    //         current: 1,
    //         pageSize: maxResultCount,
    //       })
    //     },
    //   })
    // }
    // const bulkDelete = async (ids) => {
    //   modalConfirm({
    //     title: (
    //       <div className="flex column center-items">
    //         <DeleteOutlined style={{ color: "red" }} />
    //         {L("INQUIRY_MULTI_ROW_ACTION_BULK_DELETE")}
    //       </div>
    //     ),
    //     content: L("INQUIRY_MULTI_ROW_ACTION_CONFIRM_BULK_DELETE"),
    //     onOk: async () => {
    //       // await props.inquiryStore.bulkActive(ids)
    //       onSelectChange([])
    //       handleTableChange({
    //         current: 1,
    //         pageSize: maxResultCount,
    //       })
    //     },
    //   })
    // }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }
    const columns = gettColumns(
      {
        title: L("INQUIRY_LIST_DISPLAY_NAME"),
        dataIndex: "inquiryName",
        key: "inquiryName",
        fixed: "left",
        ellipsis: false,
        render: (inquiryName: string, item: any) => (
          <div className="action-column">
            <div className="data-area" onClick={() => gotoDetail(item.id)}>
              <a className="link-text-table">
                {renderDotActive(item.isActive)} {inquiryName}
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
      props.appDataStore.projects
    )

    const {
      inquiryStore: { pageResult, isLoading },
    } = props
    return (
      <>
        <Overview />
        <DataTable
          multiActionComponent={
            rowSelection?.selectedRowKeys?.length > 0 && (
              <div className="flex gap-1">
                {/* <Button
                  onClick={() => merge()}
                  disabled={selectedRowKeys?.length < 2}
                  icon={<MergeOutlined />}
                  title={L("INQUIRY_MULTI_ROW_ACTION_MERGE_INQUIRY")}
                />

                <Button
                  onClick={() => bulkDelete(selectedRowKeys)}
                  icon={<DeleteOutlined />}
                  title={L("INQUIRY_MULTI_ROW_ACTION_BULK_DELETE")}
                /> */}
              </div>
            )
          }
          filterMasterModule={ModuleEnum.INQUIRY}
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"INQUIRY_LIST_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total: pageResult?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            // rowSelection={rowSelection}
            dataSource={pageResult?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <InquiryDetailModal
          id={inquiryId}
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
export default withRouter(Inquiries)
