import {
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons"
import { isGranted, L } from "@lib/abpUtility"
import budgetService from "@services/budget/budgetService"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import {
  Button,
  Col,
  Input,
  Row,
  Select,
  Space,
  Table,
  message,
} from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useRef, useState } from "react"
import "../budget.less"
import ModalCreateEditCommission from "./components/ModalCreateEditCommission"
import ModalCopyCommission from "./components/ModalCopyCommission"
import ModalBudgetAction from "@scenes/budget/components/ModalBudgetAction"
import DataTableBudget from "@components/DataTable/DataTableBudget"
import { ApprovalStatus, ProgramStatusEnum } from "@lib/enum"
import { formatNumber } from "@lib/helper"
import { appPermissions } from "@lib/appconst"

type Props = {
  budgetStore: BudgetStore
}

const CommissionsPage: React.FC<Props> = inject(
  Stores.BudgetStore,
)(
  observer(({ budgetStore, }) => {
    // Tất cả filter gom vào một object
    const [filters, setFilters] = useState<{
      keyword?: string
      townshipId?: number
      phaseId?: string
      approvalStatus?: number
      operationalStatus?: number
    }>({})

    // Modal control states
    const [modalVisible, setModalVisible] = useState(false)
    const [modalMode, setModalMode] = useState<"create" | "edit" | "copy" | "detail">("create")
    const [selectedCommission, setSelectedCommission] = useState<any>(undefined)
    const [approveModalVisible, setApproveModalVisible] = useState(false)
    const [actionRecord, setActionRecord] = useState<any>(undefined)
    const [actionType, setActionType] = useState<"approve" | "reject" | "active" | "close" | "delete">("approve")
    const [copyModalVisible, setCopyModalVisible] = useState(false)
    const [copyingRecord, setCopyingRecord] = useState<any>(undefined)
    const [isCopying, setIsCopying] = useState(false)

    const [pagination, setPagination] = useState({ current: 1, pageSize: 10 })

    // Phases for filter dropdown (loaded when township is selected)
    const [filterPhasesList, setFilterPhasesList] = useState<any[]>([])

    // Debounce keyword search
    const keywordDebounceRef = useRef<any>(null)

    // Load static data on init
    useEffect(() => {
      budgetStore.getTownShips()
    }, [])

    // Gọi API mỗi khi filters thay đổi
    useEffect(() => {
      setPagination((prev) => ({ ...prev, current: 1 }))
      fetchCommissions(1, pagination.pageSize)
    }, [filters])

    // Load phases khi township filter thay đổi
    useEffect(() => {
      if (filters.townshipId) {
        budgetService.getPhases(filters.townshipId).then((res) => {
          setFilterPhasesList((res || {}).items || [])
        })
      } else {
        setFilterPhasesList([])
      }
    }, [filters.townshipId])

    const fetchCommissions = async (page = pagination.current, pageSize = pagination.pageSize) => {
      try {
        const params = Object.fromEntries(
          Object.entries(filters).filter(([, v]) => v !== undefined && v !== "")
        )
        await budgetStore.getListCommissions({
          ...params,
          skipCount: (page - 1) * pageSize,
          maxResultCount: pageSize,
        })
      } catch (error) {
        console.error("Failed to load commissions from API", error)
      }
    }

    const handleKeywordChange = (value: string) => {
      if (keywordDebounceRef.current) clearTimeout(keywordDebounceRef.current)
      keywordDebounceRef.current = setTimeout(() => {
        setFilters((prev) => ({ ...prev, keyword: value || undefined }))
      }, 400)
    }

    const handleTownshipFilterChange = (val: number | undefined) => {
      setFilters((prev) => ({ ...prev, townshipId: val, phaseId: undefined }))
    }

    const handlePhaseFilterChange = (val: string | undefined) => {
      setFilters((prev) => ({ ...prev, phaseId: val }))
    }

    const handleApprovalStatusChange = (val: number | undefined) => {
      setFilters((prev) => ({ ...prev, approvalStatus: val }))
    }

    const handleOperationalStatusChange = (val: number | undefined) => {
      setFilters((prev) => ({ ...prev, operationalStatus: val }))
    }

    const handleOpenCreateModal = () => {
      setModalMode("create")
      setSelectedCommission(undefined)
      setModalVisible(true)
    }

    const handleOpenDetailModal = (record: any) => {
      setModalMode("detail")
      setSelectedCommission(record)
      setModalVisible(true)
    }

    const handleOpenEditModal = (record: any) => {
      setModalMode("edit")
      setSelectedCommission(record)
      setModalVisible(true)
    }

    const handleOpenCopyModal = (record: any) => {
      setCopyingRecord(record)
      setCopyModalVisible(true)
    }

    const handleConfirmCopy = async (newRecord: any) => {
      setIsCopying(true)
      try {
        await budgetStore.createCommission(newRecord)
        message.success(L("BUDGET_COMMISSION_COPY_SUCCESS"))
        setCopyModalVisible(false)
        setCopyingRecord(undefined)
        fetchCommissions()
      } catch (e) {
        console.error(e)
        message.error(L("BUDGET_COMMISSION_COPY_ERROR"))
      } finally {
        setIsCopying(false)
      }
    }

    const handleApprove = (record: any) => {
      setActionRecord(record)
      setActionType("approve")
      setApproveModalVisible(true)
    }

    const handleOpenRejectModal = (record: any) => {
      setActionRecord(record)
      setActionType("reject")
      setApproveModalVisible(true)
    }

    const handleOpenActiveModal = (record: any) => {
      setActionRecord(record)
      setActionType("active")
      setApproveModalVisible(true)
    }

    const handleOpenCloseModal = (record: any) => {
      setActionRecord(record)
      setActionType("close")
      setApproveModalVisible(true)
    }

    const handleDelete = (record: any) => {
      setActionRecord(record)
      setActionType("delete")
      setApproveModalVisible(true)
    }

    const handleConfirmAction = async (reasonText: string) => {
      if (!actionRecord) return
      try {
        if (actionType === "approve") {
          await budgetStore.approveCommission({
            note: reasonText
          }, actionRecord.id)
        } else if (actionType === "reject") {
          await budgetStore.rejectCommission({
            reason: reasonText
          }, actionRecord.id)
        } else if (actionType === "active") {
          await budgetStore.activeCommission(actionRecord.id)
        } else if (actionType === "close") {
          await budgetStore.closeCommission(actionRecord.id)
        } else if (actionType === "delete") {
          await budgetStore.deleteCommission(actionRecord.id)
        }
        setApproveModalVisible(false)
        fetchCommissions()
      } catch (e) {
        console.error(e)
      }
    }

    const handleSaveCommission = async (values: any) => {
      try {
        if (modalMode === "edit") {
          await budgetStore.updateCommission(selectedCommission.id, values)
        } else {
          await budgetStore.createCommission({ ...values })

        }
        setModalVisible(false)
        fetchCommissions()
      } catch (error) {
      }
    }

    // Data thật từ API (đã được filter server-side)
    const commissionsSource = budgetStore.commissions?.items || []

    const columns = [
      {
        title: L("BUDGET_COMMISSION_COL_PROGRAM"),
        dataIndex: "policyName",
        key: "policyName",
        width: 280,
        render: (text: string) => <strong className="text-truncate-3" style={{ color: "#1a1a1a" }}>{text}</strong>,
      },
      {
        title: L("PROMOTIONS_COL_TOWNSHIP"),
        dataIndex: "townshipName",
        key: "townshipName",
        width: 180,
        render: (text: string) => <span className="text-truncate-3">{text}</span>
      },
      {
        title: L("PROMOTIONS_COL_PHASE"),
        dataIndex: "phaseName",
        key: "phaseName",
        width: 180,
        render: (text: string) => <span className="text-truncate-3">{text}</span>
      },
      {
        title: L("BUDGET_AMOUNT_VND"),
        dataIndex: "totalBudget",
        key: "totalBudget",
        width: 170,
        align: "right" as const,
        render: (val: number) => (
          <strong style={{ color: "#1a1a1a" }}>
            {formatNumber(val)}
          </strong>
        ),
      },
      {
        title: L("PROMOTIONS_COL_STATUS_APPROVAL"),
        dataIndex: "approvalStatus",
        key: "approvalStatus",
        width: 150,
        render: (status: number) => {
          switch (status) {
            case ApprovalStatus.Draft:
              return <span className="budget-status-tag gray none-border">{L("PROMOTIONS_STATUS_DRAFT")}</span>
            case ApprovalStatus.PendingApproval:
              return <span className="budget-status-tag orange none-border">{L("PROMOTIONS_STATUS_PENDING")}</span>
            case ApprovalStatus.Approved:
              return <span className="budget-status-tag green none-border">{L("PROMOTIONS_STATUS_APPROVED")}</span>
            case ApprovalStatus.Rejected:
              return <span className="budget-status-tag red none-border">{L("PROMOTIONS_STATUS_REJECTED")}</span>
            default:
              return null
          }
        },
      },
      {
        title: L("PROMOTIONS_COL_STATUS_ACTIVE"),
        dataIndex: "operationalStatus",
        key: "operationalStatus",
        width: 150,
        render: (status: number) => {
          switch (status) {
            case ProgramStatusEnum.Draft:
              return <span className="budget-status-tag gray none-border">{L("PROMOTIONS_ACTIVE_STATUS_DRAFT")}</span>
            case ProgramStatusEnum.Active:
              return <span className="budget-status-tag green none-border">{L("PROMOTIONS_ACTIVE_STATUS_ACTIVE")}</span>
            case ProgramStatusEnum.Closed:
              return <span className="budget-status-tag red none-border">{L("PROMOTIONS_ACTIVE_STATUS_CLOSED")}</span>
            default:
              return null
          }
        },
      },
      {
        title: L("PROMOTIONS_COL_ACTIONS"),
        key: "actions",
        fixed: "right" as const,
        width: 180,
        render: (_, record: any) => {
          const isPending = record.approvalStatus === ApprovalStatus.PendingApproval
          const isApproved = record.approvalStatus === ApprovalStatus.Approved
          const opStatus = record.status !== undefined ? record.status : record.operationalStatus
          const canDetele = [ApprovalStatus.Draft, ApprovalStatus.Rejected].includes(record.approvalStatus)
            || [ProgramStatusEnum.Draft, ProgramStatusEnum.Closed].includes(record.operationalStatus)
          return (
            <Space size="small">
              <Button
                size="small"
                className="btn-budget-blue"
                onClick={() => handleOpenDetailModal(record)}
              >
                {L("PROMOTIONS_BTN_DETAIL")}
              </Button>

              {isGranted(appPermissions.budgetCommission.update) && <Button
                size="small"
                className="btn-budget-primary"
                onClick={() => handleOpenEditModal(record)}
              >
                {L("PROMOTIONS_BTN_EDIT")}
              </Button>}

              {isGranted(appPermissions.budgetCommission.copy) && <Button
                size="small"
                className="btn-budget-yellow"
                onClick={() => handleOpenCopyModal(record)}
              >
                {L("PROMOTIONS_BTN_COPY")}
              </Button>
              }
              {isPending && (
                <>
                  {isGranted(appPermissions.budgetCommission.approve) && <Button
                    size="small"
                    className="btn-budget-green"
                    onClick={() => handleApprove(record)}
                  >
                    {L("PROMOTIONS_BTN_APPROVE")}
                  </Button>}
                  {isGranted(appPermissions.budgetCommission.reject) && <Button
                    size="small"
                    className="btn-budget-red"
                    onClick={() => handleOpenRejectModal(record)}
                  >
                    {L("PROMOTIONS_BTN_REJECT")}
                  </Button>}
                </>
              )}

              {isApproved && (
                <>
                  {opStatus === ProgramStatusEnum.Active && isGranted(appPermissions.budgetCommission.close) && (
                    <Button
                      size="small"
                      className="btn-budget-silver"
                      onClick={() => handleOpenCloseModal(record)}
                    >
                      {L("PROMOTIONS_BTN_CLOSE")}
                    </Button>
                  )}
                  {opStatus === ProgramStatusEnum.Closed && isGranted(appPermissions.budgetCommission.active) && (
                    <Button
                      size="small"
                      className="btn-budget-green-2"
                      onClick={() => handleOpenActiveModal(record)}
                    >
                      {L("PROMOTIONS_BTN_ACTIVE")}
                    </Button>
                  )}
                </>
              )}

              {isGranted(appPermissions.budgetCommission.delete) && canDetele && (
                <Button
                  size="small"
                  className="btn-budget-red"
                  onClick={() => handleDelete(record)}
                >
                  {L("BTN_CLEAR")}
                </Button>
              )}
            </Space>
          )
        },
      },
    ]

    return (
      <div className="budget-page">
        {/* Header */}
        <div className="budget-header flex justify-content-between align-items-center mb-3">
          <span className="budget-title">{L("BUDGET_COMMISSIONS_PAGE_TITLE")}</span>
          {isGranted(appPermissions.budgetCommission.create) && <Button
            className="btn-budget-primary"
            icon={<PlusOutlined />}
            onClick={handleOpenCreateModal}
          >
            {L("BUDGET_COMMISSION_CREATE_BTN")}
          </Button>}
        </div>

        {/* Filters */}
        <Row gutter={12} className="mb-3">
          <Col span={6}>
            <Input
              placeholder={L("BUDGET_COMMISSION_SEARCH_PLACEHOLDER")}
              prefix={<SearchOutlined />}
              defaultValue={filters.keyword}
              onChange={(e) => handleKeywordChange(e.target.value)}
              allowClear
              onClear={() => handleKeywordChange("")}
            />
          </Col>
          <Col span={5}>
            <Select
              style={{ width: "100%" }}
              placeholder={L("PROMOTIONS_FILTER_ALL_TOWNSHIP")}
              value={filters.townshipId}
              onChange={handleTownshipFilterChange}
              allowClear
              options={(budgetStore.listTownship || []).map((t: any) => ({
                label: t.name,
                value: t.id,
              }))}
            />
          </Col>
          <Col span={5}>
            <Select
              style={{ width: "100%" }}
              placeholder={L("PROMOTIONS_FILTER_ALL_PHASE")}
              value={filters.phaseId}
              onChange={handlePhaseFilterChange}
              disabled={!filters.townshipId}
              allowClear
              options={(filterPhasesList || []).map((p: any) => ({
                label: p.phaseName,
                value: p.id,
              }))}
            />
          </Col>
          <Col span={4}>
            <Select
              style={{ width: "100%" }}
              placeholder={L("PROMOTIONS_FILTER_STATUS_APPROVAL")}
              value={filters.approvalStatus}
              onChange={handleApprovalStatusChange}
              allowClear
              options={[
                { label: L("PROMOTIONS_STATUS_DRAFT"), value: ApprovalStatus.Draft },
                { label: L("PROMOTIONS_STATUS_PENDING"), value: ApprovalStatus.PendingApproval },
                { label: L("PROMOTIONS_STATUS_APPROVED"), value: ApprovalStatus.Approved },
                { label: L("PROMOTIONS_STATUS_REJECTED"), value: ApprovalStatus.Rejected },
              ]}
            />
          </Col>
          <Col span={4}>
            <Select
              style={{ width: "100%" }}
              placeholder={L("PROMOTIONS_FILTER_STATUS_ACTIVE")}
              value={filters.operationalStatus}
              onChange={handleOperationalStatusChange}
              allowClear
              options={[
                { label: L("PROMOTIONS_ACTIVE_STATUS_DRAFT"), value: ProgramStatusEnum.Draft },
                { label: L("PROMOTIONS_ACTIVE_STATUS_ACTIVE"), value: ProgramStatusEnum.Active },
                { label: L("PROMOTIONS_ACTIVE_STATUS_CLOSED"), value: ProgramStatusEnum.Closed },
              ]}
            />
          </Col>
        </Row>

        {/* List Table */}
        <DataTableBudget
          resizableKey="budget-commission"
          resizableOptions={{ minWidth: 90, maxWidth: 800 }}
          pagination={{
            total: budgetStore.commissions?.totalCount || 0,
            current: pagination.current,
            pageSize: pagination.pageSize,
            onChange: ({ current, pageSize }: { current: number; pageSize: number }) => {
              setPagination({ current, pageSize })
              fetchCommissions(current, pageSize)
            },
          }}>
          <Table
            dataSource={commissionsSource}
            columns={columns}
            rowKey="id"
            pagination={false}
            loading={budgetStore.isLoading}
          />
        </DataTableBudget>

        {/* Modal Create/Edit/Detail */}
        <ModalCreateEditCommission
          visible={modalVisible}
          mode={modalMode}
          initialData={selectedCommission}
          onCancel={() => {
            setModalVisible(false)
            setSelectedCommission(undefined)
          }}
          onSave={handleSaveCommission}
          budgetStore={budgetStore}
          onEdit={() => setModalMode("edit")}
        />

        {/* Modal Copy */}
        <ModalCopyCommission
          visible={copyModalVisible}
          originalRecord={copyingRecord}
          confirmLoading={isCopying}
          onCancel={() => {
            setCopyModalVisible(false)
            setCopyingRecord(undefined)
          }}
          onConfirm={handleConfirmCopy}
          budgetStore={budgetStore}
        />

        {/* Approve/Reject Modal with reason input */}
        <ModalBudgetAction
          open={approveModalVisible}
          actionType={actionType}
          onCancel={() => setApproveModalVisible(false)}
          onConfirm={handleConfirmAction}
          recordName={actionRecord?.policyName}
        />
      </div>
    )
  })
)

export default CommissionsPage
