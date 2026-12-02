import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Button, Dropdown, Table } from "antd"
import { isGranted, L, LNotification } from "@lib/abpUtility"
import PromotionDetailModal from "./components/detail"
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
import PromotionProgramStore from "@stores/promotionProgram/promotionProgramStore"
import FilterGroupPanel from "@components/DataTable/FilterGroupPanel"
import { appPermissions } from "@lib/appconst"
interface IProps {
  promotionProgramStore: PromotionProgramStore
}

const PromotionProgram = inject(Stores.PromotionProgramStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      if (isGranted(appPermissions.promotionProgram.read)) {
        await props.promotionProgramStore.getAll({
          ...filters,
          maxResultCount,
          skipCount,
        })
      }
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
          await props.promotionProgramStore.active(id, isActive)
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
            {L("PROMOTION_MULTI_ROW_ACTION_BULK_DELETE")}
          </div>
        ),
        content: L("PROMOTION_MULTI_ROW_ACTION_CONFIRM_BULK_DELETE_PROMOTION"),
        onOk: async () => {
          await props.promotionProgramStore.bulkActive(ids)
          onSelectChange([])
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }
    const columns = gettColumns({
      title: L("PROMOTION_LIST_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      ellipsis: false,
      width: 150,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div
            className="data-area"
            onClick={() =>
              isGranted(appPermissions.promotionProgram.detail)
                ? gotoDetail(item.id)
                : undefined
            }
          >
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
                  onClick: isGranted(appPermissions.promotionProgram.delete)
                    ? () => activateOrDeactivate(item.id, !item.isActive)
                    : undefined,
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
      promotionProgramStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          multiActionComponent={
            rowSelection?.selectedRowKeys?.length > 0 ? (
              <div className="flex gap-1">
                <Button
                  onClick={() => bulkDelete(selectedRowKeys)}
                  icon={<DeleteOutlined />}
                  title={L("PROMOTION_MULTI_ROW_ACTION_BULK_DELETE")}
                />
              </div>
            ) : (
              <FilterGroupPanel handleSearch={handleFilterChange} />
            )
          }
          onCreate={
            isGranted(appPermissions.promotionProgram.create)
              ? () => gotoDetail()
              : undefined
          }
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"PROMOTION_LIST_FILTER_KEYWORD"}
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
            rowSelection={rowSelection}
            dataSource={tableData?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <PromotionDetailModal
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
export default withRouter(PromotionProgram)
