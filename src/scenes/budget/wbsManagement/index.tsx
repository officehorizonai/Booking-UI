import {
  CaretRightOutlined,
  HistoryOutlined,
  PauseOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons"
import DataTableBudget from "@components/DataTable/DataTableBudget"
import ImportDataExcel from "@components/ImportData/ImportData"
import withRouter from "@components/Layout/Router/withRouter"
import { L, isGranted } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import { ModuleEnum, WbsStatusEnum } from "@lib/enum"
import { renderDateTime } from "@lib/helper"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Input, Select, Table, Tooltip } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useRef, useState } from "react"
import "../budget.less"
import ModalActivateWbs from "./components/ModalActivateWbs"
import ModalCreateOrEditWbs from "./components/ModalCreateOrEditWbs"
import ModalDeactivateWbs from "./components/ModalDeactivateWbs"
import ModalDeleteWbs from "./components/ModalDeleteWbs"
import ModalHistoryWbs from "./components/ModalHistoryWbs"

type Props = {
  budgetStore: BudgetStore
}

const WbsManagement = inject(Stores.BudgetStore)(
  observer((props: Props) => {
    // Modals Visibility
    const [createOrEditVisible, setCreateOrEditVisible] = useState(false)
    const [selectedRecord, setSelectedRecord] = useState<any>(undefined)
    const [deactivateModalVisible, setDeactivateModalVisible] = useState(false)
    const [recordToDeactivate, setRecordToDeactivate] = useState<any>(undefined)
    const [activateModalVisible, setActivateModalVisible] = useState(false)
    const [recordToActivate, setRecordToActivate] = useState<any>(undefined)
    const [deleteModalVisible, setDeleteModalVisible] = useState(false)
    const [recordToDelete, setRecordToDelete] = useState<any>(undefined)
    const [modalImportVisible, setModalImportVisible] = useState(false)
    const [historyModalVisible, setHistoryModalVisible] = useState(false)
    const [recordToHistory, setRecordToHistory] = useState<any>(undefined)

    // Local loading flags for async button actions (set synchronously on click,
    // before any await, so the Button's loading state reacts immediately)
    const [deactivateLoading, setDeactivateLoading] = useState(false)
    const [activateLoading, setActivateLoading] = useState(false)
    const [deleteLoading, setDeleteLoading] = useState(false)
    const [saveLoading, setSaveLoading] = useState(false)

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)

    // Filter state
    const [filters, setFilters] = useState<{
      keyword: string
      usageStatus: number | undefined
    }>({
      keyword: "",
      usageStatus: undefined,
    })
    const searchTimeout = useRef<any>(null)

    const { wbsDefinitions, isLoading } = props.budgetStore

    const fetchData = (page = currentPage, size = pageSize, f = filters) => {
      props.budgetStore.getAllWbs({
        maxResultCount: size,
        skipCount: (page - 1) * size,
        ...(f.keyword ? { keyword: f.keyword } : {}),
        ...(f.usageStatus !== undefined ? { usageStatus: f.usageStatus } : {}),
      })
    }

    useEffect(() => {
      fetchData()
    }, [currentPage, pageSize])

    const handleCreate = () => {
      setSelectedRecord(undefined)
      setCreateOrEditVisible(true)
    }

    const handleEdit = (record: any) => {
      setSelectedRecord(record)
      setCreateOrEditVisible(true)
    }

    const handleToggleStatus = (record: any) => {
      if (record.isActive && record.usageStatus === 0) {
        setRecordToDeactivate(record)
        setDeactivateModalVisible(true)
      } else if (!record.isActive) {
        setRecordToActivate(record)
        setActivateModalVisible(true)
      }
    }

    const handleConfirmDeactivate = async () => {
      if (!recordToDeactivate) return
      setDeactivateLoading(true)
      try {
        await props.budgetStore.deactivateBudgetWbsDefinition(
          recordToDeactivate.id
        )
        setDeactivateModalVisible(false)
        fetchData()
      } catch (err) {
        console.error(err)
      } finally {
        setDeactivateLoading(false)
      }
    }

    const handleConfirmActivate = async () => {
      if (!recordToActivate) return
      setActivateLoading(true)
      try {
        await props.budgetStore.activateBudgetWbsDefinition(recordToActivate.id)
        setActivateModalVisible(false)
        fetchData()
      } catch (err) {
        console.error(err)
      } finally {
        setActivateLoading(false)
      }
    }

    const handleDelete = (record: any) => {
      setRecordToDelete(record)
      setDeleteModalVisible(true)
    }

    const handleHistory = (record: any) => {
      setRecordToHistory(record)
      setHistoryModalVisible(true)
    }

    const handleConfirmDelete = async () => {
      if (!recordToDelete) return
      setDeleteLoading(true)
      try {
        await props.budgetStore.deleteBudgetWbsDefinition(recordToDelete.id)
        setDeleteModalVisible(false)
        fetchData()
      } catch (err) {
        console.error(err)
      } finally {
        setDeleteLoading(false)
      }
    }

    const handleSave = async (values: any) => {
      setSaveLoading(true)
      try {
        if (selectedRecord) {
          // Edit mode
          await props.budgetStore.updateBudgetWbsDefinition(selectedRecord.id, {
            displayName: values.displayName,
            sortOrder: values.sortOrder,
            description: values.description || "",
          })
        } else {
          // Create mode
          await props.budgetStore.createBudgetWbsDefinition({
            code: values.code,
            displayName: values.displayName,
            sortOrder: values.sortOrder,
            description: values.description || "",
          })
        }
        setCreateOrEditVisible(false)
        fetchData()
      } catch (err) {
        console.error(err)
      } finally {
        setSaveLoading(false)
      }
    }

    const handleKeywordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value
      const next = { ...filters, keyword: val }
      setFilters(next)
      clearTimeout(searchTimeout.current)
      searchTimeout.current = setTimeout(() => {
        setCurrentPage(1)
        fetchData(1, pageSize, next)
      }, 400)
    }

    const handleUsageStatusChange = (value: number | undefined) => {
      const next = { ...filters, usageStatus: value }
      setFilters(next)
      setCurrentPage(1)
      fetchData(1, pageSize, next)
    }

    const columns = [
      {
        title: L("BUDGET_WBS_MANAGEMENT_COL_INDEX"),
        key: "index",
        width: 80,
        render: (_: any, __: any, index: number) => {
          const actualIndex = (currentPage - 1) * pageSize + index + 1
          return <span style={{ fontWeight: 600 }}>{actualIndex}</span>
        },
      },
      {
        title: L("BUDGET_WBS_MANAGEMENT_COL_CODE"),
        dataIndex: "code",
        key: "code",
      },
      {
        title: L("BUDGET_WBS_MANAGEMENT_COL_DISPLAY_NAME"),
        dataIndex: "displayName",
        key: "displayName",
        render: (text: string) => {
          return (
            <div
              style={{
                padding: "4px 12px",
                borderRadius: "12px",
                backgroundColor: "#e6f7ff",
                color: "#1890ff",
                fontWeight: 600,
                fontSize: "12px",
              }}
            >
              {text}
            </div>
          )
        },
      },
      {
        title: L("BUDGET_WBS_MANAGEMENT_COL_SORT_ORDER"),
        dataIndex: "sortOrder",
        key: "sortOrder",
      },
      {
        title: L("BUDGET_WBS_MANAGEMENT_COL_DESCRIPTION"),
        dataIndex: "description",
        key: "description",
        render: (text: string) => (
          <div className="text-truncate-2" title={text} style={{ width: 200 }}>
            {text}
          </div>
        ),
      },
      {
        title: L("BUDGET_WBS_MANAGEMENT_COL_STATUS"),
        key: "usageStatus",
        dataIndex: "usageStatus",
        align: "center" as const,
        render: (_: any, record: any) => {
          let status = { label: "--", className: "" }
          switch (record.usageStatus) {
            case WbsStatusEnum.NotUsed:
              status = {
                label: L("BUDGET_WBS_MANAGEMENT_STATUS_UNUSED"),
                className: "budget-status-tag green",
              }
              break
            case WbsStatusEnum.InUse:
              status = {
                label: L("BUDGET_WBS_MANAGEMENT_STATUS_USED"),
                className: "budget-status-tag red",
              }
              break
            case WbsStatusEnum.Deactivated:
              status = {
                label: L("BUDGET_WBS_MANAGEMENT_STATUS_DEACTIVATED"),
                className: "budget-status-tag orange",
              }
              break
            default:
              break
          }
          return <span className={status?.className}>{status?.label}</span>
        },
      },
      {
        title: L("BUDGET_WBS_MANAGEMENT_COL_CREATED_DATE"),
        dataIndex: "creationTime",
        key: "creationTime",
        render: (val) => (
          <span style={{ whiteSpace: "nowrap" }}>{renderDateTime(val)}</span>
        ),
      },
      {
        title: L("BUDGET_WBS_MANAGEMENT_COL_CREATED_BY"),
        dataIndex: "creatorName",
        key: "creatorName",
        render: (text: string) => (
          <div className="text-truncate-2" title={text} style={{ width: 150 }}>
            {text || "-"}
          </div>
        ),
      },
      {
        title: L("BUDGET_WBS_MANAGEMENT_COL_ACTIONS"),
        key: "actions",
        fixed: "right" as const,
        align: "right" as const,

        render: (_: any, record: any) => {
          const isEditable = record.isActive
          const isDeactivatable =
            record.isActive && record.usageStatus === WbsStatusEnum.NotUsed
          const isReactivatable = !record.isActive
          const isDeletable = record.usageStatus === WbsStatusEnum.Deactivated

          return (
            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "center",
                justifyContent: "end",
              }}
            >
              {isGranted(appPermissions.budgetWBS.update) && (
                <Button
                  size="small"
                  onClick={() => handleEdit(record)}
                  disabled={!isEditable}
                  className="btn-budget-orange"
                >
                  {L("BUDGET_WBS_MANAGEMENT_BTN_EDIT")}
                </Button>
              )}
              {isGranted(appPermissions.budgetWBS.delete) && (
                <Button
                  size="small"
                  className="btn-budget-red"
                  disabled={!isDeletable}
                  onClick={() => handleDelete(record)}
                >
                  {" "}
                  {L("BTN_CLEAR")}
                </Button>
              )}
              {isDeactivatable &&
                isGranted(appPermissions.budgetWBS.active) && (
                  <Button
                    size="small"
                    className="btn-budget-red"
                    icon={<PauseOutlined />}
                    onClick={() => handleToggleStatus(record)}
                  />
                )}

              {isReactivatable &&
                isGranted(appPermissions.budgetWBS.active) && (
                  <Button
                    size="small"
                    className="btn-budget-green"
                    icon={<CaretRightOutlined />}
                    onClick={() => handleToggleStatus(record)}
                  />
                )}

              <Tooltip title={L("BUDGET_HISTORY_TITLE")}>
                <Button
                  size="small"
                  type="text"
                  onClick={() => handleHistory(record)}
                  icon={<HistoryOutlined style={{ color: "#FB923C" }} />}
                />
              </Tooltip>
            </div>
          )
        },
      },
    ]

    const handlePaginationChange = (pageConfig: any) => {
      setCurrentPage(pageConfig.current)
      setPageSize(pageConfig.pageSize)
      // useEffect [currentPage, pageSize] will fire fetchData with updated values
    }

    return (
      <div className="budget-page">
        {/* Header */}
        <div className="budget-header">
          <div>
            <span className="budget-title">
              {L("BUDGET_WBS_MANAGEMENT_TITLE")}
            </span>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            {isGranted(appPermissions.budgetWBS.import) && (
              <Button
                className="btn-budget-primary"
                icon={<PlusOutlined />}
                onClick={() => setModalImportVisible(true)}
              >
                {L("BUDGET_WBS_MANAGEMENT_BTN_IMPORT")}
              </Button>
            )}
            {isGranted(appPermissions.budgetWBS.create) && (
              <Button
                className="btn-budget-primary"
                icon={<PlusOutlined />}
                onClick={handleCreate}
              >
                {L("BUDGET_WBS_MANAGEMENT_BTN_CREATE")}
              </Button>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "12px",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder={L("BUDGET_WBS_MANAGEMENT_FILTER_KEYWORD_PLACEHOLDER")}
            value={filters.keyword}
            onChange={handleKeywordChange}
            onClear={() =>
              handleKeywordChange({ target: { value: "" } } as any)
            }
            style={{ width: 260 }}
          />
          <Select
            allowClear
            placeholder={L("BUDGET_WBS_MANAGEMENT_FILTER_STATUS_PLACEHOLDER")}
            value={filters.usageStatus}
            onChange={handleUsageStatusChange}
            style={{ width: 260 }}
            options={[
              {
                value: WbsStatusEnum.NotUsed,
                label: L("BUDGET_WBS_MANAGEMENT_STATUS_UNUSED"),
              },
              {
                value: WbsStatusEnum.InUse,
                label: L("BUDGET_WBS_MANAGEMENT_STATUS_USED"),
              },
              {
                value: WbsStatusEnum.Deactivated,
                label: L("BUDGET_WBS_MANAGEMENT_STATUS_DEACTIVATED"),
              },
            ]}
          />
        </div>

        {/* Table List */}
        <DataTableBudget
          resizableKey="budget-type-wbs"
          resizableOptions={{ minWidth: 60, maxWidth: 800 }}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: wbsDefinitions?.totalCount || 0,
            onChange: handlePaginationChange,
          }}
        >
          <Table
            dataSource={wbsDefinitions?.items || []}
            columns={columns}
            rowKey="id"
            pagination={false}
            loading={isLoading}
            size="middle"
          />
        </DataTableBudget>

        {/* Modals */}
        <ModalCreateOrEditWbs
          visible={createOrEditVisible}
          onCancel={() => setCreateOrEditVisible(false)}
          onSave={handleSave}
          editData={selectedRecord}
          loading={saveLoading || isLoading}
        />

        <ModalDeactivateWbs
          visible={deactivateModalVisible}
          onCancel={() => setDeactivateModalVisible(false)}
          onConfirm={handleConfirmDeactivate}
          code={recordToDeactivate?.code || ""}
          loading={deactivateLoading || isLoading}
        />

        <ModalActivateWbs
          visible={activateModalVisible}
          onCancel={() => setActivateModalVisible(false)}
          onConfirm={handleConfirmActivate}
          code={recordToActivate?.code || ""}
          loading={activateLoading || isLoading}
        />

        <ModalDeleteWbs
          visible={deleteModalVisible}
          onCancel={() => setDeleteModalVisible(false)}
          onConfirm={handleConfirmDelete}
          code={recordToDelete?.code || ""}
          loading={deleteLoading || isLoading}
        />

        <ImportDataExcel
          moduleId={ModuleEnum.BUDGET_WBS}
          visible={modalImportVisible}
          onCancel={() => setModalImportVisible(false)}
        />

        <ModalHistoryWbs
          visible={historyModalVisible}
          onCancel={() => setHistoryModalVisible(false)}
          record={recordToHistory}
        />
      </div>
    )
  })
)

export default withRouter(WbsManagement)
