import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./components/columns"
import { Col, Dropdown, Row, Table } from "antd"
import { isGranted, L, LNotification } from "@lib/abpUtility"
import DetailModal from "./components/detail"

import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import AppConsts, { appPermissions } from "@lib/appconst"
import { renderDotActive } from "@lib/helper"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import TowerStore from "@stores/master-data/towerStore"
import AppDataStore from "@stores/appDataStore"
import FilterSelect from "@components/Filter/FilterSelect"

const { activeStatus } = AppConsts

interface IProps {
  towerStore: TowerStore
  appDataStore: AppDataStore
}

const Towers = inject(
  Stores.TowerStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [contactId, setContactId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.towerStore.getAll({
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
        setContactId(id)
        setModalVisible(true)
      } else {
        setContactId(undefined)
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
          await props.towerStore.active(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = gettColumns({
      title: L("TOWER_LIST_DISPLAY_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div
            className="data-area"
            onClick={() =>
              isGranted(appPermissions.masterData.tower.detail) &&
              gotoDetail(item.id)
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
      towerStore: { tableData, isLoading },
      appDataStore: { projects },
    } = props

    const customFilter = () => {
      return (
        <Row gutter={[4, 4]}>
          <Col sm={{ span: 5 }}>
            <FilterSelect
              placeholder={L("STATUS")}
              onChange={(value) => handleFilterChange({ isActive: value })}
              options={activeStatus}
            />
          </Col>

          <Col sm={{ span: 5 }}>
            <FilterSelect
              placeholder={L("PROJECT_ID")}
              onChange={(value) => {
                handleFilterChange({ projectId: value })
              }}
              options={projects}
            />
          </Col>
        </Row>
      )
    }
    return (
      <>
        <DataTable
          filterComponent={customFilter()}
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"TOWER_LIST_FILTER_KEYWORD"}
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
              x: "fit-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <DetailModal
          id={contactId}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
          }}
          onOk={() => {
            getAll()
            props.appDataStore.getListTower()
          }}
        />
      </>
    )
  })
)
export default withRouter(Towers)
