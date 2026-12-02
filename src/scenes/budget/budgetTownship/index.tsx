import { CheckCircleOutlined, ClockCircleOutlined, FileTextOutlined, PlusOutlined, StopOutlined } from "@ant-design/icons"
import DataTableBudget from "@components/DataTable/DataTableBudget"
import { isGranted, L } from "@lib/abpUtility"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Row, Select, Table } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import BudgetSummaryCard from "../components/BudgetSummaryCard"
import getColumns from "./column"
import ModalDetailBudgetTownship from "./components/ModalDetailBudgetTownship"
import ModalEditbugderTownship from "./components/ModalEditbugderTownship"
import ModalHistoryBudgetTownship from "./components/ModalHistoryBudgetTownship"
import "../budget.less"
import { filterOptions } from "@lib/helper"
import { BudgetStatusEnum } from "@lib/enum"
import { appPermissions } from "@lib/appconst"

type IProps = {
  budgetStore: BudgetStore
}

const BudgetTownship = inject(
  Stores.BudgetStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>({
      status: undefined,
      townshipId: undefined,
    })
    const [modalVisible, setModalVisible] = useState(false)
    const [detailVisible, setDetailVisible] = useState(false)
    const [historyVisible, setHistoryVisible] = useState(false)
    const [editData, setEditData] = useState<any>(undefined)
    const [historyRecord, setHistoryRecord] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    useEffect(() => {
      props.budgetStore.getTownShips()
    }, [])

    const getAll = async () => {
      props.budgetStore.getSumaryTownshipBudget()
      await props.budgetStore.getAllTownshipBudget(filters)
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const handleFilterChange = async (newFilter) => {
      setFilters((prev) => ({ ...prev, ...newFilter }))
      handleTableChange({ current: 1, pageSize: maxResultCount })
    }


    const handleCreate = () => {
      setEditData(undefined)
      setModalVisible(true)
    }

    const handleDetail = (record) => {
      setEditData(record)
      setDetailVisible(true)
    }

    const handleRequestEdit = (record) => {
      setDetailVisible(false)
      setEditData(record)
      setModalVisible(true)
    }

    const handleHistory = (record) => {
      setHistoryRecord(record)
      setHistoryVisible(true)
    }

    const handleSave = async (values) => {
      if (editData?.id) {
        await props.budgetStore.updateTownshipBudget(values)
      } else {
        await props.budgetStore.createTownshipBudget(values)
      }
      setModalVisible(false)
      getAll()
    }

    const columns = getColumns((record) => {
      handleDetail(record)
    },
      isGranted(appPermissions.budgetTownship.update) ? (record) => {
        handleRequestEdit(record)
      } : undefined,
      (record) => handleHistory(record)
    )
    const {
      budgetStore: { townshipBudgets, isLoading, sumaryTownshipBudget, listTownship }
    } = props
    const summaryCards = [
      {
        title: L("BUDGET_SUMMARY_TOTAL"),
        value: sumaryTownshipBudget?.total,
        sub: L("BUDGET_SUMMARY_TOTAL_SUB"),
        color0: '#F0F6FF',
        color60: '#DBEAFE',
        color: '#BFDBFE',
        borderColor: 'rgba(29, 111, 184, 0.18)',
        textColor: '#1D6FB8',
        valueColor: '#1E40AF',
        iconGradient: 'linear-gradient(135deg, #60A5FA 0%, #1D6FB8 100%)',
        iconShadow: '0px 3px 10px rgba(29, 111, 184, 0.35)',
        accentGradient: 'linear-gradient(180deg, #60A5FA 0%, #1D6FB8 100%)',


        icon: <FileTextOutlined style={{ color: '#ffffff', fontSize: 18 }} />,
      },
      {
        title: L("BUDGET_SUMMARY_ACTIVE"),
        value: sumaryTownshipBudget?.activeCount,
        sub: L("BUDGET_SUMMARY_ACTIVE_SUB"),
        color0: '#F0FDF4',
        color60: '#DCFCE7',
        color: '#BBF7D0',
        borderColor: 'rgba(16, 120, 64, 0.18)',
        textColor: '#059669',
        valueColor: '#065F46',
        iconGradient: 'linear-gradient(135deg, #34D399 0%, #059669 100%)',
        iconShadow: '0px 3px 10px rgba(16, 185, 129, 0.35)',
        accentGradient: 'linear-gradient(180deg, #34D399 0%, #059669 100%)',
        icon: <CheckCircleOutlined style={{ color: '#ffffff', fontSize: 18 }} />,
      },
      {
        title: L("BUDGET_SUMMARY_EXPIRING"),
        value: sumaryTownshipBudget?.expiringCount,
        sub: L("BUDGET_SUMMARY_EXPIRING_SUB"),


        color0: '#FFFBEB',
        color60: '#FEF3C7',
        color: '#FDE68A',
        borderColor: 'rgba(180, 120, 29, 0.18)',
        textColor: '#B45309',
        valueColor: '#92400E',
        iconGradient: 'linear-gradient(135deg, #FCD34D 0%, #D97706 100%)',
        iconShadow: '0px 3px 10px rgba(217, 119, 6, 0.35)',
        accentGradient: 'linear-gradient(180deg, #FCD34D 0%, #D97706 100%)',
        icon: <ClockCircleOutlined style={{ color: '#ffffff', fontSize: 18 }} />,
      },
      {
        title: L("BUDGET_SUMMARY_EXPIRED"),
        value: sumaryTownshipBudget?.expiredCount,
        sub: L("BUDGET_SUMMARY_EXPIRED_SUB"),
        color0: '#FFF5F5',
        color60: '#FEE2E2',
        color: '#FECACA',
        borderColor: 'rgba(185, 28, 28, 0.18)',
        textColor: '#DC2626',
        valueColor: '#991B1B',
        iconGradient: 'linear-gradient(135deg, #F87171 0%, #DC2626 100%)',
        iconShadow: '0px 3px 10px rgba(220, 38, 38, 0.35)',
        accentGradient: 'linear-gradient(180deg, #F87171 0%, #DC2626 100%)',
        icon: <StopOutlined style={{ color: '#ffffff', fontSize: 18 }} />,
      },
    ]
    return (
      <div className="budget-page">
        {/* Header */}
        <div className="budget-header">
          <div>
            <span className="budget-title">{L("BUDGET_PAGE_TITLE")}</span>
          </div>
          {
            isGranted(appPermissions.budgetTownship.create) &&
            <Button
              className="btn-budget-primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              {L("BUDGET_BTN_CREATE")}
            </Button>
          }
        </div>

        {/* Summary Cards */}
        <Row gutter={16} className="budget-summary">
          {summaryCards.map((card, idx) => (
            <Col span={6} key={idx}>
              <BudgetSummaryCard
                title={card.title}
                value={card.value}
                sub={card.sub}
                icon={card.icon}
                color0={card.color0}
                color60={card.color60}
                color={card.color}
                borderColor={card.borderColor}
                textColor={card.textColor}
                valueColor={card.valueColor}
                iconGradient={card.iconGradient}
                iconShadow={card.iconShadow}
                accentGradient={card.accentGradient}
              />
            </Col>
          ))}
        </Row>
        <div className="budget-filter-bar">
          <Select
            value={filters.status}
            onChange={(val) => {
              handleFilterChange({ status: val })
            }}
            placeholder={L("BUDGET_FILTER_ALL_STATUS")}
            allowClear
            style={{ minWidth: 220 }}
          >
            <Select.Option value={BudgetStatusEnum.Active}>{L("BUDGET_STATUS_ACTIVE")}</Select.Option>
            <Select.Option value={BudgetStatusEnum.Expiring}>{L("BUDGET_STATUS_EXPIRING")}</Select.Option>
            <Select.Option value={BudgetStatusEnum.Expired}>{L("BUDGET_STATUS_EXPIRED")}</Select.Option>
          </Select>

          <Select
            value={filters.townshipId}
            onChange={(val) => {
              handleFilterChange({ townshipId: val })
            }}
            placeholder={L("BUDGET_FILTER_ALL_TOWNSHIP")}
            showSearch
            filterOption={filterOptions}
            allowClear
            style={{ minWidth: 220 }}
          >
            {listTownship.map((t: any) => (
              <Select.Option key={t.id} value={t.id}>{t.name}</Select.Option>
            ))}
          </Select>
        </div>
        {/* Table */}
        <DataTableBudget
          resizableKey="budget-townships"
          resizableOptions={{ minWidth: 60, maxWidth: 800 }}
          title={<span className="font-bold">{L("BUDGET_TABLE_TITLE")}</span>}
          headerRight={
            <span className="text-muted small">
              {sumaryTownshipBudget?.total} {L("BUDGET_STATS_TOTAL")} · {sumaryTownshipBudget?.activeCount} {L("BUDGET_STATS_ACTIVE")} · {sumaryTownshipBudget?.expiringCount} {L("BUDGET_STATS_EXPIRING")} · {sumaryTownshipBudget?.expiredCount} {L("BUDGET_STATS_EXPIRED")}
            </span>
          }

          pagination={{
            pageSize: maxResultCount,
            total: townshipBudgets.totalCount,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            dataSource={townshipBudgets?.items ?? []}
            loading={isLoading}
            pagination={false}
          />
        </DataTableBudget>

        <ModalEditbugderTownship
          visible={modalVisible}
          onCancel={() => setModalVisible(false)}
          onSave={handleSave}
          editData={editData}
        />

        <ModalDetailBudgetTownship
          visible={detailVisible}
          onCancel={() => setDetailVisible(false)}
          townshipId={editData?.townshipId}
          onRequestEdit={handleRequestEdit}
        />

        <ModalHistoryBudgetTownship
          visible={historyVisible}
          onCancel={() => setHistoryVisible(false)}
          record={historyRecord}
        />


      </div>
    )
  })
)

export default BudgetTownship
