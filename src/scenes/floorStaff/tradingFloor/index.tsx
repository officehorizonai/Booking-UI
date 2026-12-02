import DataTable from "@components/DataTable"
import withRouter from "@components/Layout/Router/withRouter"
import { ModuleEnum, ModuleImportAndExportEnum } from "@lib/enum"
import AllocatedCustomerStore from "@stores/floorStaff/allocatedCustomerStore"
import BussinessTargetStore from "@stores/floorStaff/bussinessTargetStore"
import FloorStaffStore from "@stores/floorStaff/floorStaffStore"
import TradingFloorStore from "@stores/floorStaff/tradingFloorStore"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Dropdown, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import getColumns from "./components/columns"
import { isGranted, isGrantedAny, L, LNotification } from "@lib/abpUtility"
import modalConfirm from "@components/Modal/ModalConfirm"
import {
  DeleteOutlined,
  DownloadOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons"
import AppConsts, { appPermissions } from "@lib/appconst"
import { renderDotActive } from "@lib/helper"
import TradingFloorDetailDrawer from "./components"
import ImportDataExcel from "@components/ImportData/ImportData"
import { ExcelIcon } from "@components/Icon"
import ImportStore from "@stores/common/importStore"
import FilterSelect from "@components/Filter/FilterSelect"

interface IProps {
  floorStaffStore: FloorStaffStore
  tradingFloorStore: TradingFloorStore
  bussinessTargetStore: BussinessTargetStore
  allocatedCustomerStore: AllocatedCustomerStore
  importStore: ImportStore
  tabKey: any
  tabSelected: any
}
const TradingFloor = inject(
  Stores.FloorStaffStore,
  Stores.TradingFloorStore,
  Stores.BussinessTargetStore,
  Stores.AllocatedCustomerStore,
  Stores.ImportStore
)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [id, setId] = useState(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [modalImportVisible, setModalImportVisible] = useState(false)
    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.tradingFloorStore.getAll({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const goToDetail = async (id?) => {
      if (id) {
        setId(id)
        setModalVisible(true)
      } else {
        setId(undefined)
        setModalVisible(true)
      }
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const activateOrDeactivate = async (id: number, isActive: boolean) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {isActive ? (
              <DeleteOutlined style={{ color: "red" }} />
            ) : (
              <RollbackOutlined />
            )}
          </div>
        ),
        content: LNotification(
          isActive
            ? "DO_YOU_WANT_TO_ACTIVATE_THIS_ITEM"
            : "DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"
        ),
        onOk: async () => {
          await props.tradingFloorStore.activateOrDeactivate(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }
    const handleExport = async () => {
      await props.importStore.exportExcel(filters, ModuleImportAndExportEnum.AGENCYMASTER)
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

    const columns = getColumns({
      title: L("TRADINGFLOOR_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      width: 350,
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div
            className="data-area"
            onClick={() =>
              isGrantedAny(appPermissions.agencyMaster.read) &&
              goToDetail(item.id)
            }
          >
            <a className="link-text-table">
              {renderDotActive(item.isActive)}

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
                  onClick: () => activateOrDeactivate(item.id, item.isActive),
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
    const filterComponents = () => {
      return <Row gutter={[4, 0]}>
        <Col sm={{ span: 8 }}>
          <FilterSelect
            placeholder={L("STATUS")}
            onChange={(value) => handleFilterChange({ isActive: value })}
            options={AppConsts.activeStatus}
            value={filters?.isActive}
          />
        </Col>
      </Row>
    }

    const {
      tradingFloorStore: { tableData, isLoading },
    } = props

    return (
      <>
        <DataTable
          multiActionComponent={filterComponents()}

          onCreate={goToDetail}
          actionComponent={
            <>
              {isGranted(appPermissions.agencyMaster.export) && (
                <Button
                  icon={<ExcelIcon />}
                  className="button-secondary mr-1"
                  onClick={handleExport}
                  title={L("EXPORT_EXCEL")}
                />
              )}

              {isGranted(appPermissions.agencyMaster.import) && (
                <Button
                  className="button-primary"
                  icon={<DownloadOutlined />}
                  onClick={() => setModalImportVisible(true)}
                  title={L("IMPORT")}
                />
              )}
            </>
          }
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"FILTER_KEYWORD_COMPANY_NAME"}
          pagination={{
            pageSize: maxResultCount,
            total: tableData === undefined ? 0 : tableData.totalCount,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            className=" "
            rowKey={(record) => record.id}
            columns={columns}
            pagination={false}
            loading={isLoading}
            dataSource={tableData?.items ?? []}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <TradingFloorDetailDrawer
          id={id}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
            getAll()
          }}
          onOk={() => {
            getAll()
          }}
        />

        <ImportDataExcel
          moduleId={ModuleEnum.AGENCYMASTER}
          visible={modalImportVisible}
          onCancel={() => setModalImportVisible(false)}
        />
      </>
    )
  })
)

export default withRouter(TradingFloor)
