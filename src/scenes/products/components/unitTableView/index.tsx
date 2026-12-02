import DataTable from "@components/DataTable"
import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, isGranted } from "@lib/abpUtility"
import AppConsts, { appPermissions } from "@lib/appconst"
import { renderDotActive } from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import UnitMasterStore from "@stores/master-data/unitMasterStore"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import gettColumns from "./components/columns"

const { activeStatus } = AppConsts
const { licenseUnitStatus } = AppConsts
interface IProps {
  unitMasterStore: UnitMasterStore
  appDataStore: AppDataStore
  gotoDetail: (unitData: any) => void
}

const UnitsTable = inject(
  Stores.UnitMasterStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const { projects, townships, towers, propertyTypes, unitStatus, carts } =
      props.appDataStore
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>({
      hasLicense: "true",
    })

    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.unitMasterStore.getAll({
        ...filters,
        getBookingInfo: true,
        maxResultCount,
        skipCount,
      })
      onSelectChange([])
    }
    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const handleFilterChange = (newFilter) => {
      setFilters((prevFilters) => ({ ...prevFilters, ...newFilter }))
      setSkipCount(0)
    }

    const bulkChangeLicense = async (ids, hasLicense: boolean) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {hasLicense
              ? L("UNIT_VIEW_LAYOUT_MULTI_ROW_ACTION_BULK_ADD_LICENSE")
              : L("UNIT_VIEW_LAYOUT_MULTI_ROW_ACTION_BULK_REMOVE_LICENSE")}
          </div>
        ),
        content: L("UNIT_VIEW_LAYOUT_MULTI_ROW_ACTION_BULK_CHANGE_LICENSE"),
        onOk: async () => {
          await props.unitMasterStore.BulkUpdateLicense({
            unitIds: ids,
            hasLicense,
          })
          onSelectChange([])
          setSkipCount(0)
        },
      })
    }

    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 30,
    }

    const columns = gettColumns({
      title: L("UNIT_LIST_UNIT_NAME"),
      dataIndex: "unitName",
      key: "unitName",
      width: 180,
      fixed: "left",
      render: (name: string, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => props.gotoDetail(item)}>
            <a className="link-text-table text-semi-bold">
              {renderDotActive(item.isActive)} {name}
            </a>
          </div>
        </div>
      ),
    })

    const customFilter = () => {
      return (
        <Row gutter={[4, 4]} className="mb-2">
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("_ACTIVE_STATUS")}
              onChange={(value) => handleFilterChange({ isActive: value })}
              options={activeStatus}
              value={filters?.isActive}
            />
          </Col>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("TOWNSHIP")}
              onChange={(value) => {
                handleFilterChange({ townshipId: value })
              }}
              // selectProps={{ mode: "multiple" }}
              options={townships}
              value={filters?.townshipId}
            />
          </Col>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("PROJECT")}
              onChange={(value) => {
                handleFilterChange({ projectId: value })
              }}
              // selectProps={{ mode: "multiple" }}
              options={projects?.filter((project) =>
                filters?.townshipId
                  ? project.townshipId === filters.townshipId
                  : project
              )}
              value={filters?.projectId}
            />
          </Col>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("TOWER")}
              onChange={(value) => {
                handleFilterChange({ towerId: value })
              }}
              // selectProps={{ mode: "multiple" }}
              options={towers
                ?.filter((tower) =>
                  filters?.projectId
                    ? tower.projectId === filters.projectId
                    : tower
                )
                .map((tower) => ({
                  label: `${tower?.project?.projectName} - ${tower?.name}`,
                  value: tower.id,
                }))}
              value={filters?.towerId}
            />
          </Col>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("PROPERTY_TYPE")}
              onChange={(value) =>
                handleFilterChange({ productTypeIds: value })
              }
              selectProps={{ mode: "multiple" }}
              options={propertyTypes}
            />
          </Col>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("STATUS_ID")}
              onChange={(value) => handleFilterChange({ unitStatusIds: value })}
              selectProps={{ mode: "multiple" }}
              options={unitStatus}
            />
          </Col>
          <Col sm={{ span: 6 }}>
            <FilterSelect
              placeholder={L("CART_ID")}
              onChange={(value) => handleFilterChange({ cartId: value })}
              options={carts}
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
      <div className="flex column flex-1 h-100 w-100">
        {rowSelection?.selectedRowKeys?.length < 1 && customFilter()}

        <DataTable
          multiActionComponent={
            rowSelection?.selectedRowKeys?.length > 0 &&
            isGranted(
              appPermissions.masterData.unitMasterData_UpdateLicense
            ) && (
              <div className="flex gap-1">
                <Button
                  loading={isLoading}
                  type="primary"
                  onClick={() => bulkChangeLicense(selectedRowKeys, true)}
                >
                  {L("UNIT_VIEW_LAYOUT_MULTI_ROW_ACTION_BULK_ADD_LICENSE")}
                </Button>
                <Button
                  loading={isLoading}
                  type="primary"
                  onClick={() => bulkChangeLicense(selectedRowKeys, false)}
                >
                  {L("UNIT_VIEW_LAYOUT_MULTI_ROW_ACTION_BULK_REMOVE_LICENSE")}
                </Button>
              </div>
            )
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
            rowSelection={
              isGranted(appPermissions.masterData.unitMasterData_UpdateLicense)
                ? rowSelection
                : undefined
            }
            rowKey={(record) => record?.id}
            columns={columns}
            dataSource={tableData?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: 900,
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
      </div>
    )
  })
)
export default withRouter(UnitsTable)
