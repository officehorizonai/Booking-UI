import { InfoCircleOutlined, SearchOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { formatNumber, renderDateTime } from "@lib/helper"
import {
  Card,
  Col,
  ConfigProvider,
  Empty,
  Input,
  Progress,
  Row,
  Select,
  Skeleton,
  Table,
  Tag,
  Tooltip,
} from "antd"
import dayjs from "dayjs"
import React, { useMemo, useState } from "react"
import {
  PromotionUsageDisplayStatus,
  PromotionUsageItem,
  PromotionUsageSourceType,
  PromotionUsageSummary,
  getUsageDisplayStatus,
  usePromotionUsage,
} from "../hooks/usePromotionUsage"

type Props = {
  promotionId?: number | string
}

const formatMoney = (val?: number) => `${formatNumber(val ?? 0)} VNĐ`

/** Số tiền BE trả tối đa 4 chữ số thập phân */
const AMOUNT_SCALE = 10_000

const sourceTypeConfig = {
  [PromotionUsageSourceType.Booking]: {
    color: "geekblue",
    label: "PROMOTION_USAGE_SOURCE_BOOKING",
  },
  [PromotionUsageSourceType.Contract]: {
    color: "purple",
    label: "PROMOTION_USAGE_SOURCE_CONTRACT",
  },
}

const displayStatusConfig = {
  [PromotionUsageDisplayStatus.Reserve]: "orange",
  [PromotionUsageDisplayStatus.Consume]: "green",
}

const SectionTitle: React.FC<{ title: string; extra?: React.ReactNode }> = ({
  title,
  extra,
}) => (
  <div className="promotion-usage-section-title">
    <span className="title">{title}</span>
    {extra}
  </div>
)

const SummarySection: React.FC<{ summary: PromotionUsageSummary }> = ({
  summary,
}) => {
  const remainingBudgetPct =
    summary.totalBudget > 0
      ? Math.round((summary.remainingBudget / summary.totalBudget) * 100)
      : 0
  const usedQuotaPct =
    summary.quota > 0
      ? Math.round((summary.usedQuota / summary.quota) * 100)
      : 0

  // Mỗi hàng: luồng giữ chỗ (Reserve) và luồng sử dụng thực tế (Consume)
  const flowRows = [
    [
      {
        label: "PROMOTION_USAGE_RESERVE",
        value: summary.totalReserved,
        tone: "reserve",
      },
      {
        label: "PROMOTION_USAGE_RELEASE",
        value: summary.totalReleased,
        tone: "neutral",
      },
      {
        label: "PROMOTION_USAGE_NET_RESERVE",
        value: summary.netReserved,
        tone: "reserve",
        isNet: true,
      },
    ],
    [
      {
        label: "PROMOTION_USAGE_CONSUME",
        value: summary.totalConsumed,
        tone: "consume",
      },
      {
        label: "PROMOTION_USAGE_REVERSE",
        value: summary.totalReversed,
        tone: "neutral",
      },
      {
        label: "PROMOTION_USAGE_NET_CONSUME",
        value: summary.netConsumed,
        tone: "consume",
        isNet: true,
      },
    ],
  ]

  return (
    <>
      <Row gutter={[12, 12]}>
        <Col xs={24} md={8}>
          <div className="promotion-usage-kpi total">
            <div className="kpi-label">{L("PROMOTION_USAGE_TOTAL_BUDGET")}</div>
            <div className="kpi-value">{formatMoney(summary.totalBudget)}</div>
          </div>
        </Col>
        <Col xs={24} md={8}>
          <div className="promotion-usage-kpi remaining">
            <div className="kpi-label">
              <span>{L("PROMOTION_USAGE_REMAINING_BUDGET")}</span>
              <Tooltip
                title={`${remainingBudgetPct}% ${L(
                  "PROMOTION_USAGE_OF_TOTAL_BUDGET"
                )}`}
              >
                <span className="kpi-extra">{remainingBudgetPct}%</span>
              </Tooltip>
            </div>
            <div className="kpi-value">
              {formatMoney(summary.remainingBudget)}
            </div>
          </div>
        </Col>
        <Col xs={24} md={8}>
          <div className="promotion-usage-kpi quota">
            <div className="kpi-label">
              <span>{L("PROMOTION_USAGE_QUOTA")}</span>
              <span>
                {L("PROMOTION_USAGE_REMAINING_QUOTA")}:{" "}
                <strong className="remaining">
                  {formatNumber(summary.remainingQuota)}
                </strong>
              </span>
            </div>
            <Tooltip
              title={`${L("PROMOTION_USAGE_USED_QUOTA")}: ${formatNumber(
                summary.usedQuota
              )}`}
            >
              <div className="kpi-value">
                <span className="used">{formatNumber(summary.usedQuota)}</span>
                <span className="total"> / {formatNumber(summary.quota)}</span>
                <span className="unit">
                  {" "}
                  {L("PROMOTION_USAGE_USED_QUOTA").toLowerCase()}
                </span>
              </div>
            </Tooltip>
            <Progress
              className="kpi-progress"
              percent={usedQuotaPct}
              showInfo={false}
              strokeColor="#b32424"
              trailColor="#f0e6e4"
              size={["100%", 3]}
            />
          </div>
        </Col>
      </Row>

      <div className="promotion-usage-flow">
        {flowRows.map((row, rowIndex) => (
          <Row gutter={[10, 10]} key={rowIndex}>
            {row.map((tile) => (
              <Col xs={24} sm={8} key={tile.label}>
                <div
                  className={`flow-tile ${tile.tone} ${
                    tile.isNet ? "net" : ""
                  }`}
                >
                  <div className="flow-label">{L(tile.label)}</div>
                  <div className="flow-value">{formatMoney(tile.value)}</div>
                </div>
              </Col>
            ))}
          </Row>
        ))}
      </div>
    </>
  )
}

const PromotionUsageTab: React.FC<Props> = ({ promotionId }) => {
  const { summary, items, isLoading } = usePromotionUsage(promotionId)

  const [keyword, setKeyword] = useState("")
  const [sourceType, setSourceType] = useState<PromotionUsageSourceType>()
  const [displayStatus, setDisplayStatus] =
    useState<PromotionUsageDisplayStatus>()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const filteredItems = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    return items.filter(
      (item) =>
        (!kw || item.unitCode?.toLowerCase().includes(kw)) &&
        (!sourceType || item.sourceType === sourceType) &&
        (!displayStatus || getUsageDisplayStatus(item.status) === displayStatus)
    )
  }, [items, keyword, sourceType, displayStatus])

  const filteredTotalAmount = useMemo(
    // Cộng theo đơn vị 1/10.000 để tránh sai số float (vd 0,67 + 0,8 = 1,4700003)
    () =>
      filteredItems.reduce(
        (sum, item) => sum + Math.round((item.amount || 0) * AMOUNT_SCALE),
        0
      ) / AMOUNT_SCALE,
    [filteredItems]
  )

  const columns = [
    {
      title: "#",
      key: "index",
      width: 50,
      align: "center" as const,
      render: (_: any, __: any, index: number) =>
        (page - 1) * pageSize + index + 1,
    },
    {
      title: L("PROMOTION_USAGE_UNIT_CODE"),
      dataIndex: "unitCode",
      key: "unitCode",
      render: (val: string) => <strong>{val}</strong>,
    },
    {
      title: L("PROMOTION_USAGE_AMOUNT"),
      dataIndex: "amount",
      key: "amount",
      align: "right" as const,
      sorter: (a: PromotionUsageItem, b: PromotionUsageItem) =>
        a.amount - b.amount,
      render: (val: number) => (
        <span className="promotion-usage-amount">{formatMoney(val)}</span>
      ),
    },
    {
      title: L("PROMOTION_USAGE_SOURCE_TYPE"),
      dataIndex: "sourceType",
      key: "sourceType",
      align: "center" as const,
      render: (val: PromotionUsageSourceType) => {
        const config = sourceTypeConfig[val]
        return config ? <Tag color={config.color}>{L(config.label)}</Tag> : "-"
      },
    },
    {
      title: L("PROMOTION_USAGE_STATUS"),
      dataIndex: "status",
      key: "status",
      align: "center" as const,
      render: (val: string) => {
        const status = getUsageDisplayStatus(val)
        return (
          <Tag color={displayStatusConfig[status]}>
            {L(`PROMOTION_USAGE_${status.toUpperCase()}`)}
          </Tag>
        )
      },
    },
    {
      title: (
        <Tooltip title={L("PROMOTION_USAGE_VERSION_TOOLTIP")}>
          {L("PROMOTION_USAGE_VERSION")}{" "}
          <InfoCircleOutlined style={{ color: "#8c8c8c" }} />
        </Tooltip>
      ),
      dataIndex: "version",
      key: "version",
      align: "center" as const,
      width: 120,
      sorter: (a: PromotionUsageItem, b: PromotionUsageItem) =>
        a.version - b.version,
      render: (val: number) => (
        <span className="promotion-usage-version">v{val}</span>
      ),
    },
    {
      title: (
        <Tooltip title={L("PROMOTION_USAGE_LAST_CALL_TIME_TOOLTIP")}>
          {L("PROMOTION_USAGE_LAST_CALL_TIME")}{" "}
          <InfoCircleOutlined style={{ color: "#8c8c8c" }} />
        </Tooltip>
      ),
      dataIndex: "lastCallTime",
      key: "lastCallTime",
      width: 170,
      defaultSortOrder: "descend" as const,
      sorter: (a: PromotionUsageItem, b: PromotionUsageItem) =>
        dayjs(a.lastCallTime).valueOf() - dayjs(b.lastCallTime).valueOf(),
      render: renderDateTime,
    },
  ]

  return (
    // Modal bọc Form disabled ở mode detail — bỏ disabled để filter/phân trang vẫn dùng được
    <ConfigProvider componentDisabled={false}>
      <Card
        size="small"
        styles={{ body: { padding: 12 } }}
        style={{ marginBottom: 12 }}
      >
        {isLoading ? (
          <Skeleton active paragraph={{ rows: 3 }} />
        ) : summary ? (
          <SummarySection summary={summary} />
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
      </Card>

      <Card
        size="small"
        styles={{ body: { padding: 16 } }}
        style={{ marginBottom: 14 }}
      >
        <SectionTitle
          title={L("PROMOTION_USAGE_LIST")}
          extra={
            <span className="promotion-usage-count">
              {filteredItems.length}
            </span>
          }
        />
        <Row gutter={[8, 8]} style={{ marginBottom: 12 }}>
          <Col xs={24} md={10}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder={L("PROMOTION_USAGE_SEARCH_UNIT")}
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setPage(1)
              }}
            />
          </Col>
          <Col xs={12} md={7}>
            <Select
              allowClear
              style={{ width: "100%" }}
              placeholder={L("PROMOTION_USAGE_SOURCE_TYPE")}
              value={sourceType}
              onChange={(val) => {
                setSourceType(val)
                setPage(1)
              }}
              options={Object.entries(sourceTypeConfig).map(
                ([value, config]) => ({
                  value: Number(value),
                  label: L(config.label),
                })
              )}
            />
          </Col>
          <Col xs={12} md={7}>
            <Select
              allowClear
              style={{ width: "100%" }}
              placeholder={L("PROMOTION_USAGE_STATUS")}
              value={displayStatus}
              onChange={(val) => {
                setDisplayStatus(val)
                setPage(1)
              }}
              options={Object.values(PromotionUsageDisplayStatus).map(
                (status) => ({
                  value: status,
                  label: L(`PROMOTION_USAGE_${status.toUpperCase()}`),
                })
              )}
            />
          </Col>
        </Row>

        <Table
          loading={isLoading}
          dataSource={filteredItems}
          columns={columns}
          rowKey="uniqueId"
          size="small"
          scroll={{ x: 800 }}
          pagination={{
            current: page,
            pageSize,
            total: filteredItems.length,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            showTotal: (total) => `${total} items`,
            onChange: (p, pSize) => {
              setPage(p)
              setPageSize(pSize)
            },
          }}
          summary={() =>
            filteredItems.length > 0 && (
              <Table.Summary.Row className="promotion-usage-summary-row">
                <Table.Summary.Cell index={0} colSpan={2}>
                  {L("PROMOTION_USAGE_TOTAL")}
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <span className="promotion-usage-amount">
                    {formatMoney(filteredTotalAmount)}
                  </span>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={3} colSpan={4} />
              </Table.Summary.Row>
            )
          }
        />
      </Card>
    </ConfigProvider>
  )
}

export default PromotionUsageTab
