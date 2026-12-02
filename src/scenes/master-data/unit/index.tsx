import {
  DeleteOutlined,
  DownloadOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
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
import ImportStore from "@stores/common/importStore"
import UnitMasterStore from "@stores/master-data/unitMasterStore"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Dropdown, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import gettColumns from "./components/columns"
import CustomerDetailModal from "./components/detail"

const { activeStatus, licenseUnitStatus } = AppConsts
interface IProps {
  unitMasterStore: UnitMasterStore
  importStore: ImportStore
  appDataStore: AppDataStore
}

const Units = inject(
  Stores.UnitMasterStore,
  Stores.AppDataStore,
  Stores.ImportStore
)(
  observer((props: IProps) => {
    const { projects, towers } = props.appDataStore
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [modalImportVisible, setModalImportVisible] = useState(false)
    const [contactId, setContactId] = useState<any>(undefined)

    const [listTower, setListTower] = useState<any>(towers)
    useEffect(() => {
      initMasterData()
    }, [])

    const initMasterData = () => {
      Promise.all([
        props.appDataStore.GetListUnitFacility(),
      ]).catch(console.error)
    }
    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.unitMasterStore.getAll({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const handleExport = async () => {
      await props.importStore.exportExcel(
        filters,
        ModuleImportAndExportEnum.UNIT
      )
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
    const checkFilter = (key: string, value: any) => {
      switch (key) {
        case "project":
          if (value) {
            const newTower = towers.filter((tower) =>
              tower.projectId ? tower.projectId === value : tower
            )
            setListTower(newTower)
            setFilters((prevFilters) => {
              const updatedFilters = { ...prevFilters, towerId: undefined }
              return updatedFilters
            })
          } else {
            setListTower([])
          }

          break
        // case "tower":
        //   setListTower(value)
        //   break
        default:
          break
      }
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
          await props.unitMasterStore.active(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = gettColumns({
      title: L("UNIT_LIST_UNIT_NAME"),
      dataIndex: "unitName",
      key: "unitName",
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div
            className="data-area"
            onClick={() =>
              isGranted(appPermissions.masterData.unitMasterData.detail) &&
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
                isGranted(appPermissions.masterData.unitMasterData.delete)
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
    })

    const customFilter = () => {
      return (
        <Row gutter={[4, 4]}>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("STATUS")}
              onChange={(value) => handleFilterChange({ isActive: value })}
              options={activeStatus}
            />
          </Col>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("PROJECT")}
              onChange={(value) => {
                handleFilterChange({ projectId: value })
                checkFilter("project", value)
              }}
              // selectProps={{ mode: "multiple" }}
              options={projects}
            />
          </Col>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("TOWER")}
              onChange={(value) => {
                handleFilterChange({ towerId: value })
              }}
              // selectProps={{ mode: "multiple" }}
              options={listTower.map((tower) => ({
                label: `${tower?.project?.projectName} - ${tower?.name}`,
                value: tower.id,
              }))}
            />
          </Col>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("STATUS_LICENSE")}
              onChange={(value) => handleFilterChange({ hasLicense: value })}
              options={licenseUnitStatus}
              value={filters?.hasLicense}
            />
          </Col>
        </Row>
      )
    }

    const {
      unitMasterStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          filterComponent={customFilter()}
          onCreate={gotoDetail}
          actionComponent={
            <>
              {isGranted(appPermissions.masterData.unitMasterData.export) && (
                <Button
                  icon={<ExcelIcon />}
                  className="button-secondary mr-1"
                  onClick={handleExport}
                  title={L("EXPORT_EXCEL")}
                />
              )}

              {isGranted(appPermissions.masterData.unitMasterData.import) && (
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
          searchPlaceholder={"UNIT_LIST_FILTER_KEYWORD"}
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
        <CustomerDetailModal
          id={contactId}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
          }}
          onOk={() => {
            getAll()
          }}
        />
        <ImportDataExcel
          moduleId={ModuleEnum.UNIT}
          visible={modalImportVisible}
          onCancel={() => setModalImportVisible(false)}
        />
        {/* <ExportCofiguration
          moduleId={ModuleEnum.UNIT}
          visible={modalExportVisible}
          onCancel={() => setModalExportVisible(false)}
          onOk={handleExport}
        /> */}
      </>
    )
  })
)
export default withRouter(Units)
