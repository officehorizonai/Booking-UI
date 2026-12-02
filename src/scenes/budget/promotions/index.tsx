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
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import React, { useEffect, useMemo, useRef, useState } from "react"
import "../budget.less"
import ModalCreateEditPromotion from "./components/ModalCreateEditPromotion"
import ModalCopyPromotion from "./components/ModalCopyPromotion"
import ModalBudgetAction from "@scenes/budget/components/ModalBudgetAction"
import DataTableBudget from "@components/DataTable/DataTableBudget"
import { ApprovalStatus, ProgramStatusEnum } from "@lib/enum"
import { appPermissions } from "@lib/appconst"

type Props = {
  budgetStore: BudgetStore
}

const PromotionsPage: React.FC<Props> = inject(
  Stores.BudgetStore,
)(
  observer(({ budgetStore }) => {
    // All filters in one object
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
    const [selectedPromotion, setSelectedPromotion] = useState<any>(undefined)
    const [actionModalVisible, setActionModalVisible] = useState(false)
    const [actionRecord, setActionRecord] = useState<any>(undefined)
    const [actionType, setActionType] = useState<"approve" | "reject" | "active" | "close" | "delete">("approve")
    const [copyModalVisible, setCopyModalVisible] = useState(false)
    const [copyingRecord, setCopyingRecord] = useState<any>(undefined)
    const [copySubmitting, setCopySubmitting] = useState(false)

    // Phases for filter dropdown (loaded when township is selected)
    const [filterPhasesList, setFilterPhasesList] = useState<any[]>([])

    const [pagination, setPagination] = useState({ current: 1, pageSize: 10 })

    // Debounce keyword search
    const keywordDebounceRef = useRef<any>(null)

    // Load townships on mount
    useEffect(() => {
      budgetStore.getTownShips()
    }, [])

    // Refetch when filters change, reset to page 1
    useEffect(() => {
      setPagination((prev) => ({ ...prev, current: 1 }))
      fetchPromotions(1, pagination.pageSize)
    }, [filters])

    // Load phases when township filter changes
    useEffect(() => {
      if (filters.townshipId) {
        budgetService.getPhases(filters.townshipId).then((res) => {
          setFilterPhasesList((res || {}).items || [])
        })
      } else {
        setFilterPhasesList([])
      }
    }, [filters.townshipId])

    const fetchPromotions = async (page = pagination.current, pageSize = pagination.pageSize) => {
      try {
        const params = Object.fromEntries(
          Object.entries(filters).filter(([, v]) => v !== undefined && v !== "")
        )
        await budgetStore.getPromotions({
          ...params,
          skipCount: (page - 1) * pageSize,
          maxResultCount: pageSize,
        })
      } catch (error) {
        console.error("Failed to load promotions from API", error)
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
      setSelectedPromotion(undefined)
      setModalVisible(true)
    }

    const handleOpenDetailModal = (record: any) => {
      setModalMode("detail")
      setSelectedPromotion(record)
      setModalVisible(true)
    }

    const handleOpenEditModal = (record: any) => {
      setModalMode("edit")
      setSelectedPromotion(record)
      setModalVisible(true)
    }

    const handleOpenCopyModal = (record: any) => {
      setCopyingRecord(record)
      setCopyModalVisible(true)
    }

    const handleConfirmCopy = async (payload: any) => {
      setCopySubmitting(true)
      try {
        await budgetStore.createPromotion({ ...payload, isDraft: true })
        message.success(L("BUDGET_PROMOTION_COPY_SUCCESS"))
        setCopyModalVisible(false)
        setCopyingRecord(undefined)
        fetchPromotions()
      } catch (e) {
        message.error(L("BUDGET_PROMOTION_COPY_ERROR"))
      } finally {
        setCopySubmitting(false)
      }
    }

    const handleApprove = (record: any) => {
      setActionRecord(record)
      setActionType("approve")
      setActionModalVisible(true)
    }

    const handleOpenRejectModal = (record: any) => {
      setActionRecord(record)
      setActionType("reject")
      setActionModalVisible(true)
    }

    const handleOpenActiveModal = (record: any) => {
      setActionRecord(record)
      setActionType("active")
      setActionModalVisible(true)
    }

    const handleOpenCloseModal = (record: any) => {
      setActionRecord(record)
      setActionType("close")
      setActionModalVisible(true)
    }

    const handleDelete = (record: any) => {
      setActionRecord(record)
      setActionType("delete")
      setActionModalVisible(true)
    }

    const handleConfirmAction = async (reasonText: string) => {
      if (!actionRecord) return
      try {
        if (actionType === "approve") {
          await budgetStore.approvePromotion({ note: reasonText }, actionRecord.id)
        } else if (actionType === "reject") {
          await budgetStore.rejectPromotion({ reason: reasonText }, actionRecord.id)
        } else if (actionType === "active") {
          await budgetStore.activatePromotion(actionRecord.id)
        } else if (actionType === "close") {
          await budgetStore.closePromotion(actionRecord.id)
        } else if (actionType === "delete") {
          await budgetStore.deletePromotion(actionRecord.id)
        }
        setActionModalVisible(false)
        fetchPromotions()
      } catch (e) {
        console.error(e)
      }
    }

    const handleSavePromotion = async (values: any) => {
      try {
        const { _attachmentTabRef, ...payload } = values
        if (modalMode === "edit") {
          await budgetStore.updatePromotion(selectedPromotion.id, payload)
          message.success(L("BUDGET_PROMOTION_UPDATE_SUCCESS"))
        } else {
          const dataCreate = await budgetStore.createPromotion(payload)

          // Upload pending attachment files if any
          if (dataCreate?.id && _attachmentTabRef?.current) {
            await _attachmentTabRef.current.uploadPendingFiles(dataCreate.id)
          }
          message.success(L("BUDGET_PROMOTION_CREATE_SUCCESS"))
        }
        setModalVisible(false)
        fetchPromotions()
      } catch (error) {
        console.log(error)
      }
    }

    // Server-side filtered data
    const promotionsSource = budgetStore.promotions?.items || []

    const columns = useMemo(() => [
      {
        title: L("PROMOTIONS_COL_PROGRAM"),
        dataIndex: "programName",
        key: "programName",
        width: 260,
        render: (text: string) => <strong className="text-truncate-3" style={{ color: "#1a1a1a" }}>{text}</strong>,
      },
      {
        title: L("PROMOTIONS_COL_TOWNSHIP"),
        dataIndex: "townshipName",
        key: "townshipName",
        width: 160,
        render: (text: string) => <span className="text-truncate-3">{text}</span>,
      },
      {
        title: L("PROMOTIONS_COL_PHASE"),
        dataIndex: "phaseName",
        key: "phaseName",
        width: 160,
        render: (text: string) => <span className="text-truncate-3">{text}</span>,
      },
      {
        title: L("PROMOTIONS_COL_TIME"),
        key: "time",
        width: 170,
        render: (_: any, record: any) => {
          const start = dayjs(record.startDate)
          const end = dayjs(record.endDate)
          const sameYear = record.startDate && record.endDate && start.year() === end.year()

          const startStr = record.startDate
            ? start.format(sameYear ? "DD/MM" : "DD/MM/YYYY")
            : "--"
          const endStr = record.endDate
            ? end.format("DD/MM/YYYY")
            : "--"

          return <span>{`${startStr} – ${endStr}`}</span>
        },
      },
      {
        title: L("PROMOTIONS_COL_BUDGET"),
        dataIndex: "totalBudget",
        key: "totalBudget",
        width: 150,
        align: "right" as const,
        render: (val: number) => (
          <strong style={{ color: "#1a1a1a" }}>
            {(val ?? 0).toLocaleString("vi-VN")}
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
        width: 380,
        render: (_: any, record: any) => {
          const isPending = record.approvalStatus === ApprovalStatus.PendingApproval
          const isApproved = record.approvalStatus === ApprovalStatus.Approved
          const opStatus = record.status !== undefined ? record.status : record.operationalStatus
          const canDetele = [ApprovalStatus.Draft, ApprovalStatus.Rejected].includes(record.approvalStatus)

          return (
            <Space size="small">
              <Button
                size="small"
                className="btn-budget-blue"
                onClick={() => handleOpenDetailModal(record)}
              >
                {L("PROMOTIONS_BTN_DETAIL")}
              </Button>

              {isGranted(appPermissions.budgetPromotion.update) && <Button
                size="small"
                className="btn-budget-primary"
                onClick={() => handleOpenEditModal(record)}
              >
                {L("PROMOTIONS_BTN_EDIT")}
              </Button>}

              {isGranted(appPermissions.budgetPromotion.copy) && <Button
                size="small"
                className="btn-budget-yellow"
                onClick={() => handleOpenCopyModal(record)}
              >
                {L("PROMOTIONS_BTN_COPY")}
              </Button>}

              {isPending && (
                <>
                  {isGranted(appPermissions.budgetPromotion.approve) && <Button
                    size="small"
                    className="btn-budget-green"
                    onClick={() => handleApprove(record)}
                  >
                    {L("PROMOTIONS_BTN_APPROVE")}
                  </Button>}
                  {isGranted(appPermissions.budgetPromotion.reject) && <Button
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
                  {opStatus === ProgramStatusEnum.Active && isGranted(appPermissions.budgetPromotion.close) && (
                    <Button
                      size="small"
                      className="btn-budget-silver"
                      onClick={() => handleOpenCloseModal(record)}
                    >
                      {L("PROMOTIONS_BTN_CLOSE")}
                    </Button>
                  )}
                  {opStatus === ProgramStatusEnum.Closed && isGranted(appPermissions.budgetPromotion.active) && (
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

              {isGranted(appPermissions.budgetPromotion.delete) && canDetele && (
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

    ], [])

    return (
      <div className="budget-page">
        {/* Header */}
        <div className="budget-header flex justify-content-between align-items-center mb-3">
          <div>
            <span className="budget-title">{L("PROMOTIONS_PAGE_TITLE")}</span>
          </div>
          {isGranted(appPermissions.budgetPromotion.create) && <Button
            className="btn-budget-primary"
            icon={<PlusOutlined />}
            onClick={handleOpenCreateModal}
          >
            {L("PROMOTIONS_BTN_CREATE")}
          </Button>}
        </div>

        {/* Filters */}
        <Row gutter={12} className="mb-3">
          <Col span={6}>
            <Input
              placeholder={L("PROMOTIONS_SEARCH_PLACEHOLDER")}
              prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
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
          resizableKey="budget-promotions"
          resizableOptions={{ minWidth: 90, maxWidth: 800 }}
          pagination={{
            total: budgetStore.promotions?.totalCount || 0,
            current: pagination.current,
            pageSize: pagination.pageSize,
            onChange: ({ current, pageSize }: { current: number; pageSize: number }) => {
              setPagination({ current, pageSize })
              fetchPromotions(current, pageSize)
            },
          }}>
          <Table
            dataSource={promotionsSource}
            columns={columns}
            rowKey="id"
            pagination={false}
            loading={budgetStore.isLoading}
          />
        </DataTableBudget>

        {/* Modal Create/Edit/Detail */}
        <ModalCreateEditPromotion
          visible={modalVisible}
          mode={modalMode}
          initialData={selectedPromotion}
          onCancel={() => {
            setModalVisible(false)
            setSelectedPromotion(undefined)
          }}
          onSave={handleSavePromotion}
          budgetStore={budgetStore}
          onEdit={() => setModalMode("edit")}
        />

        {/* Modal Copy */}
        <ModalCopyPromotion
          visible={copyModalVisible}
          originalRecord={copyingRecord}
          onCancel={() => {
            setCopyModalVisible(false)
            setCopyingRecord(undefined)
          }}
          onConfirm={handleConfirmCopy}
          confirmLoading={copySubmitting}
        />

        {/* Approve/Reject/Active/Close Modal */}
        <ModalBudgetAction
          open={actionModalVisible}
          actionType={actionType}
          onCancel={() => setActionModalVisible(false)}
          onConfirm={handleConfirmAction}
          recordName={actionRecord?.programName}
        />
      </div>
    )
  })
)

export default PromotionsPage
