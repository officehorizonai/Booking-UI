import {
  HistoryOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons"
import DataTableBudget from "@components/DataTable/DataTableBudget"
import withRouter from "@components/Layout/Router/withRouter"
import { L, isGranted } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Input, Select, Table, Tooltip } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useMemo, useState } from "react"
import "../budget.less"
import ModalCreateOrEditPromotionType from "./components/ModalCreateOrEditPromotionType"
import ModalDeletePromotionType from "./components/ModalDeletePromotionType"
import ModalHistoryBudgetPromotionType from "./components/ModalHistoryBudgetPromotionType"

type Props = {
  budgetStore: BudgetStore
}

const BudgetPromotionTypes = inject(Stores.BudgetStore)(
  observer((props: Props) => {
    const [createOrEditVisible, setCreateOrEditVisible] = useState(false)
    const [selectedRecord, setSelectedRecord] = useState<any>(undefined)
    const [deleteModalVisible, setDeleteModalVisible] = useState(false)
    const [recordToDelete, setRecordToDelete] = useState<any>(undefined)
    const [historyModalVisible, setHistoryModalVisible] = useState(false)
    const [recordToHistory, setRecordToHistory] = useState<any>(undefined)
    const [isDeleting, setIsDeleting] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)

    // Filter state
    const [searchText, setSearchText] = useState("")
    const [isVerifyFilter, setIsVerifyFilter] = useState<
      "all" | "true" | "false"
    >("all")

    useEffect(() => {
      props.budgetStore.getBudgetPromotionTypes()
    }, [])

    const handleCreate = () => {
      setSelectedRecord(undefined)
      setCreateOrEditVisible(true)
    }

    const handleEdit = (record: any) => {
      setSelectedRecord(record)
      setCreateOrEditVisible(true)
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
      setIsDeleting(true)
      try {
        await props.budgetStore.deleteBudgetPromotionType(recordToDelete.id)
        props.budgetStore.getBudgetPromotionTypes()
        setDeleteModalVisible(false)
      } catch (err) {
        console.error(err)
      } finally {
        setIsDeleting(false)
      }
    }

    const handleSave = async (values: any) => {
      try {
        if (selectedRecord) {
          await props.budgetStore.updateBudgetPromotionType(selectedRecord.id, {
            id: selectedRecord.id,
            name: values.name,
            isVerify: values.isVerify,
          })
        } else {
          // Create
          await props.budgetStore.createBudgetPromotionType({
            name: values.name,
            isVerify: values.isVerify,
          })
        }
        setCreateOrEditVisible(false)
        props.budgetStore.getBudgetPromotionTypes()
      } catch (err) {
        console.error(err)
      }
    }

    const columns = [
      {
        title: L("TABLE_INDEX"),
        key: "index",
        width: 80,
        render: (_: any, __: any, index: number) => index + 1,
      },

      {
        title: L("BUDGET_TYPE_DEFINITIONS_COL_DISPLAY_NAME"),
        dataIndex: "name",
        key: "name",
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
        title: L("COL_IS_VERIFY"),
        dataIndex: "isVerify",
        key: "isVerify",
        render: (text) =>
          text ? (
            <div className="budget-status-tag blue none-border w-100">{L("_YES")}</div>
          ) : (
            <div className="budget-status-tag red none-border w-100">{L("_NO")}</div>
          ),
      },

      {
        title: L("PROMOTIONS_COL_ACTIONS"),
        key: "actions",
        fixed: "right" as const,
        align: "right" as const,
        render: (_: any, record: any) => {
          return (
            <div
              style={{
                display: "flex",
                gap: "8px",
                alignItems: "center",
                justifyContent: "end",
              }}
            >
              {isGranted(appPermissions.budgetPromotionType.update) && (
                <Button
                  size="small"
                  className="btn-budget-orange"
                  onClick={() => handleEdit(record)}
                >
                  {L("PROMOTIONS_BTN_EDIT")}
                </Button>
              )}
              {isGranted(appPermissions.budgetPromotionType.delete) && (
                <Button
                  size="small"
                  className="btn-budget-red"
                  onClick={() => handleDelete(record)}
                >
                  {L("BTN_CLEAR")}
                </Button>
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

    const {
      budgetStore: { budgetPromotionTypes },
    } = props

    // Client-side filtering
    const filteredData = useMemo(() => {
      const all = budgetPromotionTypes || []
      return all.filter((item) => {
        const matchesSearch =
          !searchText ||
          item.name?.toLowerCase().includes(searchText.toLowerCase())

        const matchesIsVerify =
          isVerifyFilter === "all" ||
          (isVerifyFilter === "true" && item.isVerify) ||
          (isVerifyFilter === "false" && !item.isVerify)

        return matchesSearch && matchesIsVerify
      })
    }, [budgetPromotionTypes, searchText, isVerifyFilter])

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchText(e.target.value)
      setCurrentPage(1)
    }

    const handleIsVerifyFilterChange = (value: "all" | "true" | "false") => {
      setIsVerifyFilter(value)
      setCurrentPage(1)
    }

    return (
      <div className="budget-page">
        {/* Header */}
        <div className="budget-header">
          <div>
            <span className="budget-title">
              {L("BUDGET_PROMOTION_TYPE_TITLE")}
            </span>
          </div>
          {isGranted(appPermissions.budgetPromotionType.create) && (
            <Button
              className="btn-budget-primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              {L("BUDGET_PROMOTION_TYPE_BTN_CREATE")}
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
            placeholder={L("BUDGET_PROMOTION_TYPE_FILTER_SEARCH_PLACEHOLDER")}
            value={searchText}
            onChange={handleSearchChange}
            style={{ width: 260 }}
          />
          <Select
            value={isVerifyFilter}
            onChange={handleIsVerifyFilterChange}
            style={{ width: 260 }}
            // allowClear
            options={[
              {
                value: "all",
                label: L("BUDGET_PROMOTION_TYPE_FILTER_IS_VERIFY_ALL"),
              },
              { value: "true", label: L("PROMOTION_TYPE_IS_VERIFY_YES") },
              { value: "false", label: L("PROMOTION_TYPE_IS_VERIFY_NO") },
            ]}
          />
        </div>

        {/* Table List */}
        <DataTableBudget
          resizableKey="budget-promotion-type"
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

        {/* Creation & Modification Modal */}
        <ModalCreateOrEditPromotionType
          visible={createOrEditVisible}
          onCancel={() => setCreateOrEditVisible(false)}
          onSave={handleSave}
          editData={selectedRecord}
          loading={props.budgetStore.isLoading}
        />

        {/* Deletion Confirmation Modal */}
        <ModalDeletePromotionType
          visible={deleteModalVisible}
          onCancel={() => setDeleteModalVisible(false)}
          onConfirm={handleConfirmDelete}
          code={recordToDelete?.name}
          loading={isDeleting || props.budgetStore.isLoading}
        />

        {/* History Modal */}
        <ModalHistoryBudgetPromotionType
          visible={historyModalVisible}
          onCancel={() => setHistoryModalVisible(false)}
          record={recordToHistory}
        />
      </div>
    )
  })
)

export default withRouter(BudgetPromotionTypes)
