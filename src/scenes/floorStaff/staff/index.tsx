import {
  DeleteOutlined,
  DownloadOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import FilterSelect from "@components/Filter/FilterSelect"
import { ExcelIcon } from "@components/Icon"
import ImportDataExcel from "@components/ImportData/ImportData"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, LNotification, isGranted } from "@lib/abpUtility"
import AppConsts, { appPermissions } from "@lib/appconst"
import { ModuleEnum, ModuleImportAndExportEnum } from "@lib/enum"
import { renderDotActive } from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import BlockUserStore from "@stores/blockUser/blockUserStore"
import ImportStore from "@stores/common/importStore"
import AllocatedCustomerStore from "@stores/floorStaff/allocatedCustomerStore"
import BussinessTargetStore from "@stores/floorStaff/bussinessTargetStore"
import FloorStaffStore from "@stores/floorStaff/floorStaffStore"
import TradingFloorStore from "@stores/floorStaff/tradingFloorStore"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Dropdown, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import StaffDetailDrawer from "./components"
import getColumns from "./components/columns"

const { livingDefaultStatus } = AppConsts

interface IProps {
  appDataStore: AppDataStore
  floorStaffStore: FloorStaffStore
  tradingFloorStore: TradingFloorStore
  bussinessTargetStore: BussinessTargetStore
  allocatedCustomerStore: AllocatedCustomerStore
  blockUserStore: BlockUserStore
  importStore: ImportStore
  tabKey: any
  tabSelected: any
}
const Staff = inject(
  Stores.AppDataStore,
  Stores.FloorStaffStore,
  Stores.TradingFloorStore,
  Stores.BussinessTargetStore,
  Stores.AllocatedCustomerStore,
  Stores.BlockUserStore,
  Stores.ImportStore
)(
  observer((props: IProps) => {
    const {
      appDataStore: { agencyMasters },
    } = props
    const [filters, setFilters] = useState<any>({
      isDefaultOnLiving: false,
    })
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [id, setId] = useState(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [modalImportVisible, setModalImportVisible] = useState(false)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.floorStaffStore.getAll({
        ...filters,
        maxResultCount,
        skipCount,
        getAgency: true,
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
        setId(id)
        setModalVisible(true)
      } else {
        setId(undefined)
        setModalVisible(true)
      }
    }

    const handleExport = async () => {
      await props.importStore.exportExcel(
        filters,
        ModuleImportAndExportEnum.AGENT_FAKE_MODULE
      )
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
          console.log(id)
          await props.floorStaffStore.activateOrDeactivate(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = getColumns(
      {
        title: L("CUSTOMER_LIST_DISPLAY_NAME"),
        dataIndex: "displayName",
        key: "displayName",
        fixed: "left",
        width: 200,
        ellipsis: false,
        render: (displayName: string, item: any) => (
          <div className="action-column">
            <div className="data-area" onClick={() => gotoDetail(item.id)}>
              <a className="link-text-table">
                {renderDotActive(item.isActive)}

                {displayName}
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
      props.appDataStore?.sources ?? []
    )

    const renderFilterComponent = () => (
      <Row gutter={[4, 0]}>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("BOOKING_FILTER_AGENCY_MASTER")}
            onChange={(value) => handleFilterChange({ agencyMasterId: value })}
            options={agencyMasters}
          />
        </Col>
        <Col sm={{ span: 6, offset: 0 }}>
          <FilterSelect
            defaultValue={"false"}
            allowClear={false}
            placeholder={L("FILTER_IS_DEFAULT_LIVING")}
            onChange={(value) =>
              handleFilterChange({ isDefaultOnLiving: value })
            }
            options={livingDefaultStatus}
          />
        </Col>
      </Row>
    )
    const {
      floorStaffStore: { tableData, isLoading },
    } = props

    return (
      <>
        <DataTable
          multiActionComponent={renderFilterComponent()}
          actionComponent={
            <>
              {isGranted(appPermissions.staff.exportAgent) && (
                <Button
                  icon={<ExcelIcon />}
                  className="button-secondary mr-1"
                  onClick={handleExport}
                  title={L("EXPORT_EXCEL")}
                />
              )}
              {isGranted(appPermissions.customer.importAgencyMasterUser) && (
                <Button
                  className="button-primary"
                  icon={<DownloadOutlined />}
                  onClick={() => setModalImportVisible(true)}
                  title={L("IMPORT")}
                />
              )}
            </>
          }
          filterMasterModule={ModuleEnum.AGENCYMASTER}
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"CUSTOMER_LIST_FILTER_KEYWORD"}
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
        <StaffDetailDrawer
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
          moduleId={ModuleImportAndExportEnum.NHAN_VIEN_SAN}
          visible={modalImportVisible}
          onCancel={() => setModalImportVisible(false)}
        />
      </>
    )
  })
)

export default withRouter(Staff)
