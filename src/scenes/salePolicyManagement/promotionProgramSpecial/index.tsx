import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Dropdown, Table } from "antd"
import { isGranted, L, LNotification } from "@lib/abpUtility"
import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import FilterGroupPanel from "@components/DataTable/FilterGroupPanel"
import PromotionProgramStore from "@stores/promotionProgram/promotionProgramStore"
import ModalDetail from "./components/ModalDetail"
import { appPermissions } from "@lib/appconst"

interface IProps {
  promotionProgramStore: PromotionProgramStore
}

const PromotionProgramSpecial = inject(Stores.PromotionProgramStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)

    useEffect(() => {
      initDate()
    }, [])

    const initDate = async () => {}

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      if (isGranted(appPermissions.specialPromotionProgram.read)) {
        await props.promotionProgramStore.getAllSpecial({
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
      id ? setEntityId(id) : setEntityId(undefined)

      setModalVisible(true)
    }

    const handleModalOk = async () => {
      setModalVisible(false)
      getAll()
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
          await props.promotionProgramStore.activeSpecial(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = gettColumns({
      title: L("PAYMENT_PROMOTION_SPECIAL_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      width: 200,
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column py-1">
          <div
            className="data-area"
            onClick={
              isGranted(appPermissions.specialPromotionProgram.detail)
                ? () => gotoDetail(item.id)
                : undefined
            }
          >
            <a className="link-text-table small">
              {/* {renderDotActive(item.isActive)} */}
              {name}
            </a>
          </div>
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                {
                  key: "active",
                  label: L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                  onClick: isGranted(
                    appPermissions.specialPromotionProgram.delete
                  )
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
      promotionProgramStore: { specialPromotionPrograms, isLoading },
    } = props
    return isGranted(appPermissions.specialPromotionProgram.page) ? (
      <>
        <DataTable
          multiActionComponent={
            <FilterGroupPanel handleSearch={handleFilterChange} />
          }
          onCreate={
            isGranted(appPermissions.specialPromotionProgram.create)
              ? () => gotoDetail()
              : undefined
          }
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"PAYMENT_SCHEDULE_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total: specialPromotionPrograms?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            dataSource={specialPromotionPrograms?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>

        <ModalDetail
          visible={modalVisible}
          idDetail={entityId}
          onClose={() => setModalVisible(false)}
          onOke={handleModalOk}
        />
      </>
    ) : (
      <div className="container-element">
        <h3 className="text-center">{L("NOT_PERMISSION")}</h3>
      </div>
    )
  })
)
export default withRouter(PromotionProgramSpecial)
