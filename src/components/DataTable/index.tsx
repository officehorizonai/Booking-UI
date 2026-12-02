import { PlusCircleFilled, ReloadOutlined } from "@ant-design/icons"
import FilterSearch from "@components/Filter/FilterSearch"
import { ExcelIcon } from "@components/Icon"
import { ModuleEnum } from "@lib/enum"
import { Button, Pagination } from "antd"
import { debounce } from "lodash"
import React, { useCallback } from "react"
import { L, isGranted } from "../../lib/abpUtility"
import "./DataTable.less"
import TableFilterSelect from "./components/tableFilterSelect"

export interface IDataTableProps {
  title?: string
  keywordPlaceholder?: string
  textAddNew?: string
  onCreate?: any
  onRefresh?: any
  exportExcel?: any
  disable?: boolean
  pagination?: any
  createPermission?: string
  exportPermission?: string
  handleRefresh?: (key, value) => void
  handleSearch?: any
  actionComponent?: any
  multiActionComponent?: any
  filterComponent?: any
  overviewComponent?: any
  children?: any
  searchPlaceholder?: any
  filterMasterModule?: ModuleEnum
  filterBeforeSearchComponent?: any
  tableLineStyle?: any
}

const DataTable: React.FunctionComponent<IDataTableProps> = ({
  title,
  textAddNew,
  onCreate,
  onRefresh,
  exportExcel,
  pagination,
  disable,
  createPermission,
  exportPermission,
  actionComponent,
  multiActionComponent,
  filterComponent,
  handleSearch,
  searchPlaceholder,
  filterMasterModule,
  overviewComponent,
  filterBeforeSearchComponent,
  tableLineStyle,
  ...props
}) => {
  const handleCreate = () => {
    onCreate && onCreate()
  }

  const handleRefresh = () => {
    onRefresh && onRefresh()
  }
  const handleExport = () => {
    exportExcel && exportExcel()
  }
  const handleOnChange = (page, pageSize) => {
    if (pagination.onChange) {
      pagination.onChange({ current: page, pageSize: pageSize })
    }
  }
  const handleFilter = useCallback(
    async (name, value) => {
      const updatedFilters = { [name]: value }
      await handleSearch(updatedFilters)
    },
    [handleSearch]
  )
  const updateSearch = debounce(async (name, value) => {
    handleFilter(name, value)
  }, 200)

  return (
    <div className="datatable-with-overview">
      <div className="card-table">
        {filterComponent && <div className="p-2 pb-0">{filterComponent}</div>}
        {(multiActionComponent ||
          actionComponent ||
          onCreate ||
          handleSearch ||
          filterMasterModule ||
          onRefresh) && (
          <div className="flex space-between center-items action-line">
            <div className="flex-1">
              {multiActionComponent ? (
                <div> {multiActionComponent} </div>
              ) : (
                filterMasterModule && (
                  <TableFilterSelect
                    onChange={(value) => handleFilter("queryIds", value)}
                    module={filterMasterModule}
                  />
                )
              )}
            </div>

            <div className="d-flex justify-content-between content-right">
              <div className="d-flex align-items-center">
                {filterBeforeSearchComponent && filterBeforeSearchComponent}
                {handleSearch && (
                  <FilterSearch
                    onChange={(e) => updateSearch("keyword", e.target?.value)}
                    placeholder={L(searchPlaceholder ?? "SEARCH")}
                  />
                )}
                {exportExcel &&
                  (!exportPermission || isGranted(exportPermission)) && (
                    <Button
                      icon={<ExcelIcon />}
                      className="button-secondary"
                      onClick={handleExport}
                      title={L("EXPORT_EXCEL")}
                    />
                  )}

                {actionComponent && actionComponent}
                {onCreate &&
                  (!createPermission || isGranted(createPermission)) && (
                    <Button
                      className="button-primary"
                      icon={!textAddNew ? <PlusCircleFilled /> : undefined}
                      disabled={disable}
                      onClick={handleCreate}
                      style={{
                        boxShadow: "0px 4px 8px rgba(110, 186, 196, 0.2)",
                      }}
                      title={textAddNew ?? L("ADD_NEW")}
                    >
                      {textAddNew}
                    </Button>
                  )}
                {onRefresh && (
                  <Button
                    className="button-primary"
                    icon={<ReloadOutlined />}
                    disabled={disable}
                    onClick={handleRefresh}
                    style={{
                      boxShadow: "0px 4px 8px rgba(110, 186, 196, 0.2)",
                    }}
                    title={L("REFRESH")}
                  />
                )}
              </div>
            </div>
          </div>
        )}
        {title && <div className="pb-2 pl-2 text-primary">{title}</div>}
        {overviewComponent && <div className="pb-1">{overviewComponent}</div>}
        <div className="table-line" style={tableLineStyle}>
          {props.children}
        </div>
        {pagination && pagination.total > 0 && (
          <div className="action-line">
            <Pagination
              size="small"
              showTotal={(total) => L("TOTAL_{0}_ITEMS", total)}
              {...pagination}
              onChange={handleOnChange}
              showSizeChanger
              pageSizeOptions={[10, 20, 50, 100, 500, 1000, 2000]}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default DataTable
