import { ReloadOutlined } from "@ant-design/icons"
import BudgetHistoryTab from "@scenes/budget/components/BudgetHistoryTab"
import { Button } from "antd"
import React, { useEffect, useMemo, useState } from "react"
import { useGetApiServicesAppCommissionGetCommissionAuditLogs } from "src/api/commission/commission"

type Props = {
  commissionId?: number
  active: boolean
}

const DEFAULT_PAGE_SIZE = 10

const ChangeHistoryTab: React.FC<Props> = ({ commissionId, active }) => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  // Reset paging when switching to another policy
  useEffect(() => {
    setPage(1)
    setPageSize(DEFAULT_PAGE_SIZE)
  }, [commissionId])

  const { data, isFetching, refetch } =
    useGetApiServicesAppCommissionGetCommissionAuditLogs(
      {
        CommissionId: commissionId as number,
        SkipCount: (page - 1) * pageSize,
        MaxResultCount: pageSize,
      },
      {
        query: {
          enabled: active && !!commissionId,
          refetchOnWindowFocus: false,
        },
      }
    )

  const result = (data as any)?.result

  // BudgetHistoryTab reads `field`; this API returns `fieldName`
  const historyData = useMemo(
    () =>
      (result?.items || []).map((log: any) => ({
        ...log,
        changes: (log.changes || []).map((change: any) => ({
          ...change,
          field: change.fieldName || change.propertyName,
        })),
      })),
    [result]
  )

  return (
    <>
      <div className="flex justify-end mb-2">
        <Button
          icon={<ReloadOutlined />}
          className="button-primary"
          onClick={() => refetch()}
          loading={isFetching}
          disabled={!commissionId}
        />
      </div>
      <BudgetHistoryTab
        isHistoryLoading={isFetching}
        historyData={historyData}
        totalCount={result?.totalCount || 0}
        currentPage={page}
        pageSize={pageSize}
        onPageChange={(nextPage, nextPageSize) => {
          setPage(nextPageSize !== pageSize ? 1 : nextPage)
          setPageSize(nextPageSize)
        }}
      />
    </>
  )
}

export default ChangeHistoryTab
