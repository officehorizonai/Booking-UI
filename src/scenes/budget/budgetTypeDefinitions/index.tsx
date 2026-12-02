import {
  CaretRightOutlined,
  ExclamationCircleOutlined,
  HistoryOutlined,
  PauseOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons"
import DataTableBudget from "@components/DataTable/DataTableBudget"
import withRouter from "@components/Layout/Router/withRouter"
import { L, isGranted } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import { renderDateTime } from "@lib/helper"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Input, Select, Table, Tooltip, message } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useMemo, useState } from "react"
import "../budget.less"
import ModalActivateBudgetType from "./components/ModalActivateBudgetType"
import ModalCreateOrEditBudgetType from "./components/ModalCreateOrEditBudgetType"
import ModalDeactivateBudgetType from "./components/ModalDeactivateBudgetType"
import ModalDeleteBudgetType from "./components/ModalDeleteBudgetType"
import ModalHistoryBudgetTypeDefinition from "./components/ModalHistoryBudgetTypeDefinition"

type Props = {
  budgetStore: BudgetStore
}

const BudgetTypeDefinitions = inject(Stores.BudgetStore)(
  observer((props: Props) => {
    const [createOrEditVisible, setCreateOrEditVisible] = useState(false)
    const [selectedRecord, setSelectedRecord] = useState<any>(undefined)
    const [deactivateModalVisible, setDeactivateModalVisible] = useState(false)
    const [recordToDeactivate, setRecordToDeactivate] = useState<any>(undefined)
    const [activateModalVisible, setActivateModalVisible] = useState(false)
    const [recordToActivate, setRecordToActivate] = useState<any>(undefined)
    const [deleteModalVisible, setDeleteModalVisible] = useState(false)
    const [recordToDelete, setRecordToDelete] = useState<any>(undefined)
    const [historyModalVisible, setHistoryModalVisible] = useState(false)
    const [recordToHistory, setRecordToHistory] = useState<any>(undefined)
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)

    // Local loading flags so Confirm buttons flip to loading synchronously,
    // regardless of when the mobx store's own isLoading flag turns true.
    const [deactivateLoading, setDeactivateLoading] = useState(false)
    const [activateLoading, setActivateLoading] = useState(false)
    const [deleteLoading, setDeleteLoading] = useState(false)
    const [saveLoading, setSaveLoading] = useState(false)

    // Filter state
    const [searchText, setSearchText] = useState("")
    const [statusFilter, setStatusFilter] = useState<
      "all" | "active" | "inactive"
    >("all")

    useEffect(() => {
      props.budgetStore.getBudgetTypeDefinitions()
    }, [])

    const handleCreate = () => {
      setSelectedRecord(undefined)
      setCreateOrEditVisible(true)
    }

    const handleEdit = (record: any) => {
      setSelectedRecord(record)
      setCreateOrEditVisible(true)
    }

    const handleToggleStatus = (record: any) => {
      if (record.isActive) {
        // Business Rule: Township must have at least 1 Active budget type
        if (budgetTypeDefinitions?.filter((d) => d.isActive).length <= 1) {
          message.error(L("BUDGET_TYPE_DEFINITIONS_WARN_MIN_ACTIVE"))
          return
        }
        setRecordToDeactivate(record)
        setDeactivateModalVisible(true)
      } else {
        setRecordToActivate(record)
        setActivateModalVisible(true)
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

    const handleConfirmDeactivate = async () => {
      if (!recordToDeactivate) return
      setDeactivateLoading(true)
      try {
        await props.budgetStore.deactivateBudgetTypeDefinition(
          recordToDeactivate.id
        )
        props.budgetStore.getBudgetTypeDefinitions()
        setDeactivateModalVisible(false)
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
        await props.budgetStore.activateBudgetTypeDefinition(
          recordToActivate.id
        )
        props.budgetStore.getBudgetTypeDefinitions()
        setActivateModalVisible(false)
      } catch (err) {
        console.error(err)
      } finally {
        setActivateLoading(false)
      }
    }

    const handleConfirmDelete = async () => {
      if (!recordToDelete) return
      setDeleteLoading(true)
      try {
        await props.budgetStore.deleteBudgetTypeDefinition(recordToDelete.id)
        props.budgetStore.getBudgetTypeDefinitions()
        setDeleteModalVisible(false)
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
          await props.budgetStore.updateBudgetTypeDefinition(
            selectedRecord.id,
            {
              displayName: values.displayName,
              sortOrder: values.sortOrder,
            }
          )
        } else {
          // Create
          await props.budgetStore.createBudgetTypeDefinition({
            code: values.code,
            displayName: values.displayName,
            sortOrder: values.sortOrder,
          })
        }
        setCreateOrEditVisible(false)
        props.budgetStore.getBudgetTypeDefinitions()
      } catch (err) {
        console.error(err)
      } finally {
        setSaveLoading(false)
      }
    }

    const {
      budgetStore: { budgetTypeDefinitions },
    } = props

    // Client-side filtering
    const filteredData = useMemo(() => {
      const all = budgetTypeDefinitions || []
      return all.filter((item) => {
        const matchesSearch =
          !searchText ||
          item.code?.toLowerCase().includes(searchText.toLowerCase()) ||
          item.displayName?.toLowerCase().includes(searchText.toLowerCase())

        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "active" && item.isActive) ||
          (statusFilter === "inactive" && !item.isActive)

        return matchesSearch && matchesStatus
      })
    }, [budgetTypeDefinitions, searchText, statusFilter])

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchText(e.target.value)
      setCurrentPage(1)
    }

    const handleStatusFilterChange = (value: "all" | "active" | "inactive") => {
      setStatusFilter(value)
      setCurrentPage(1)
    }

    const columns = [
      {
        title: L("BUDGET_TYPE_DEFINITIONS_COL_INDEX"),
        key: "index",
        width: 80,
        render: (_: any, __: any, index: number) =>
          (currentPage - 1) * pageSize + index + 1,
      },
      {
        title: L("BUDGET_TYPE_DEFINITIONS_COL_CODE"),
        dataIndex: "code",
        key: "code",
        render: (text: string) => (
          <span title={text} className="max-w-120">
            {text}
          </span>
        ),
      },
      {
        title: L("BUDGET_TYPE_DEFINITIONS_COL_DISPLAY_NAME"),
        dataIndex: "displayName",
        key: "displayName",
        render: (text: string) => (
          <div
            title={text}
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
        ),
      },
      {
        title: L("BUDGET_TYPE_DEFINITIONS_COL_SORT_ORDER"),
        dataIndex: "sortOrder",
        key: "sortOrder",
      },
      {
        title: L("BUDGET_TYPE_DEFINITIONS_COL_STATUS"),
        dataIndex: "isActive",
        key: "isActive",
        render: (isActive: boolean) => {
          return isActive ? (
            <span className={"budget-status-tag green"}>
              ● {L("BUDGET_TYPE_DEFINITIONS_STATUS_ACTIVE")}
            </span>
          ) : (
            <span className={"budget-status-tag red"}>
              ● {L("BUDGET_TYPE_DEFINITIONS_STATUS_INACTIVE")}
            </span>
          )
        },
      },
      {
        title: L("BUDGET_TYPE_DEFINITIONS_COL_CREATED_DATE"),
        dataIndex: "creationTime",
        key: "creationTime",
        render: (val) => (
          <span style={{ whiteSpace: "nowrap" }}>{renderDateTime(val)}</span>
        ),
      },
      {
        title: L("BUDGET_TYPE_DEFINITIONS_COL_CREATED_BY"),
        dataIndex: "creatorName",
        key: "creatorName",
        render: (text: string) => (
          <div className="text-truncate-2" title={text} style={{ width: 150 }}>
            {text || "-"}
          </div>
        ),
      },
      {
        title: L("BUDGET_TYPE_DEFINITIONS_COL_ACTIONS"),
        key: "actions",
        fixed: "right" as const,
        align: "right" as const,
        width: 10,
        render: (_: any, record: any) => {
          const canDelete = !record.isActive
          return (
            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "center",
                justifyContent: "end",
              }}
            >
              {isGranted(appPermissions.budgetType.update) && (
                <Button
                  size="small"
                  className="btn-budget-orange"
                  onClick={() => handleEdit(record)}
                >
                  {L("BUDGET_TYPE_DEFINITIONS_BTN_EDIT")}
                </Button>
              )}
              {isGranted(appPermissions.budgetType.delete) && (
                <Tooltip
                  title={
                    record.isActive
                      ? L("BUDGET_TYPE_DEFINITIONS_DELETE_TOOLTIP_ACTIVE")
                      : ""
                  }
                >
                  <Button
                    size="small"
                    className="btn-budget-red"
                    disabled={!canDelete}
                    onClick={() => handleDelete(record)}
                  >
                    {" "}
                    {L("BTN_CLEAR")}
                  </Button>
                </Tooltip>
              )}
              {isGranted(appPermissions.budgetType.update) && (
                <>
                  {record.isActive ? (
                    <Button
                      size="small"
                      className="btn-budget-red"
                      icon={<PauseOutlined />}
                      onClick={() => handleToggleStatus(record)}
                    />
                  ) : (
                    <Button
                      size="small"
                      className="btn-budget-green"
                      icon={<CaretRightOutlined />}
                      onClick={() => handleToggleStatus(record)}
                    />
                  )}
                </>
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

    return (
      <div className="budget-page">
        {/* Header */}
        <div className="budget-header">
          <div>
            <span className="budget-title">
              {L("BUDGET_TYPE_DEFINITIONS_TITLE")}
            </span>
          </div>
          {isGranted(appPermissions.budgetType.create) && (
            <Button
              className="btn-budget-primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              {L("BUDGET_TYPE_DEFINITIONS_BTN_CREATE")}
            </Button>
          )}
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
            placeholder={L("BUDGET_TYPE_DEFINITIONS_FILTER_SEARCH_PLACEHOLDER")}
            value={searchText}
            onChange={handleSearchChange}
            style={{ width: 260 }}
          />
          <Select
            value={statusFilter}
            placeholder={L("BUDGET_TYPE_DEFINITIONS_FILTER_STATUS_ALL")}
            onChange={handleStatusFilterChange}
            style={{ width: 260 }}
            options={[
              {
                value: "all",
                label: L("BUDGET_TYPE_DEFINITIONS_FILTER_STATUS_ALL"),
              },
              {
                value: "active",
                label: L("BUDGET_TYPE_DEFINITIONS_STATUS_ACTIVE"),
              },
              {
                value: "inactive",
                label: L("BUDGET_TYPE_DEFINITIONS_STATUS_INACTIVE"),
              },
            ]}
          />
        </div>

        {/* Table List */}
        <DataTableBudget
          resizableKey="budget-type-definition"
          resizableOptions={{ minWidth: 60, maxWidth: 800 }}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: filteredData.length,
            onChange: (p: any) => {
              setCurrentPage(p.current)
              setPageSize(p.pageSize)
            },
          }}
        >
          <Table
            dataSource={filteredData.slice(
              (currentPage - 1) * pageSize,
              currentPage * pageSize
            )}
            columns={columns}
            rowKey="id"
            pagination={false}
            loading={props.budgetStore.isLoading}
            size="middle"
          />
        </DataTableBudget>

        {/* Warning Notes Banner */}
        <div className="warning-note-banner">
          <ExclamationCircleOutlined
            style={{ color: "#faad14", fontSize: "18px" }}
          />
          <span style={{ color: "#ad6800", fontSize: "13px", fontWeight: 300 }}>
            {L("BUDGET_TYPE_DEFINITIONS_WARN_CODE_IMMUTABLE")}
          </span>
        </div>

        {/* Creation & Modification Modal */}
        <ModalCreateOrEditBudgetType
          visible={createOrEditVisible}
          onCancel={() => setCreateOrEditVisible(false)}
          onSave={handleSave}
          editData={selectedRecord}
          loading={saveLoading || props.budgetStore.isLoading}
        />

        {/* Deactivation Confirmation Modal */}
        <ModalDeactivateBudgetType
          visible={deactivateModalVisible}
          onCancel={() => setDeactivateModalVisible(false)}
          onConfirm={handleConfirmDeactivate}
          code={recordToDeactivate?.code}
          loading={deactivateLoading || props.budgetStore.isLoading}
        />

        {/* Activation Confirmation Modal */}
        <ModalActivateBudgetType
          visible={activateModalVisible}
          onCancel={() => setActivateModalVisible(false)}
          onConfirm={handleConfirmActivate}
          code={recordToActivate?.code}
          loading={activateLoading || props.budgetStore.isLoading}
        />

        {/* Delete Confirmation Modal */}
        <ModalDeleteBudgetType
          visible={deleteModalVisible}
          onCancel={() => setDeleteModalVisible(false)}
          onConfirm={handleConfirmDelete}
          code={recordToDelete?.code}
          loading={deleteLoading || props.budgetStore.isLoading}
        />

        {/* History Modal */}
        <ModalHistoryBudgetTypeDefinition
          visible={historyModalVisible}
          onCancel={() => setHistoryModalVisible(false)}
          record={recordToHistory}
        />
      </div>
    )
  })
)

export default withRouter(BudgetTypeDefinitions)
