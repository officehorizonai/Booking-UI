import React, { useEffect, useState } from "react"
import { Modal } from "antd"
import { CloseOutlined } from "@ant-design/icons"
import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import BudgetStore from "@stores/budget/budgetStore"
import Stores from "@stores/storeIdentifier"
import BudgetHistoryTab from "../../components/BudgetHistoryTab"
import "../../budget.less"

type Props = {
  budgetStore?: BudgetStore
  visible: boolean
  onCancel: () => void
  record?: any
}

const ModalHistoryBudgetTypeDefinition: React.FC<Props> = inject(Stores.BudgetStore)(
  observer(({ budgetStore, visible, onCancel, record }: Props) => {
    const [historyData, setHistoryData] = useState<any[]>([])
    const [isHistoryLoading, setIsHistoryLoading] = useState(false)
    const [totalCount, setTotalCount] = useState(0)
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)

    useEffect(() => {
      if (visible && record?.id) {
        fetchHistory(1, pageSize)
      }
    }, [visible, record?.id])

    useEffect(() => {
      if (!visible) {
        setHistoryData([])
        setTotalCount(0)
        setCurrentPage(1)
        setPageSize(10)
      }
    }, [visible])

    const fetchHistory = async (page: number, size: number) => {
      if (!record?.id) return
      setIsHistoryLoading(true)
      try {
        const res = await budgetStore!.getBudgetTypeDefinitionAuditLogs(record.id, {
          skipCount: (page - 1) * size,
          maxResultCount: size,
        })
        setHistoryData(res?.items || [])
        setTotalCount(res?.totalCount || 0)
      } catch (e) {
        console.error(e)
      } finally {
        setIsHistoryLoading(false)
      }
    }

    const handlePageChange = (page: number, size: number) => {
      setCurrentPage(page)
      setPageSize(size)
      fetchHistory(page, size)
    }

    return (
      <Modal
        open={visible}
        onCancel={onCancel}
        width={860}
        style={{ top: 20 }}
        destroyOnClose
        className="budget-detail-modal"
        maskClosable={false}
        closeIcon={<CloseOutlined />}
        footer={null}
        title={
          <div>
            <span style={{ fontSize: "18px", fontWeight: 700, color: "#7f7f7f" }}>
              {L("BUDGET_HISTORY_TITLE")} {" "}
              {record?.code && (
                <span style={{ color: "#1c1c1c" }}>
                  {record.code}
                </span>
              )}
            </span>
          </div>
        }
      >
        <BudgetHistoryTab
          isHistoryLoading={isHistoryLoading}
          historyData={historyData}
          totalCount={totalCount}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={handlePageChange}
        />
      </Modal>
    )
  })
)

export default ModalHistoryBudgetTypeDefinition
