import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"
import { Card, Tag } from "antd"
import React from "react"

interface TownshipBalanceProps {
  balance: {
    totalBudget?: number
    totalAllocated?: number
    totalUsed?: number
    totalAvailable?: number
    usagePercentage?: number
    totalReserved?: number
    isExpired?: boolean
  }
}



const WARNING_THRESHOLD = 80
const CRITICAL_THRESHOLD = 95

const TownshipBalanceCard: React.FC<TownshipBalanceProps> = ({ balance }) => {
  const {
    totalBudget = 0,
    totalUsed = 0,
    totalAvailable = 0,
    totalReserved = 0,
    usagePercentage = 0,
    isExpired = false,
  } = balance

  // Calculate reserved budget
  const reserved = totalReserved

  // Calculate percentages
  const totalVal = totalBudget || 1 // Avoid division by zero

  const reservedPct = (reserved / totalVal) * 100
  const availablePct = (totalAvailable / totalVal) * 100

  // Status tag
  const statusText = isExpired ? L("BUDGET_EXPIRED") : L("BUDGET_ACTIVE")
  const statusColor = isExpired ? "red" : "green"

  // Usage text based on percentage
  let statusDesc = L("BUDGET_STATUS_NORMAL")
  let strokeColor = "linear-gradient(90deg, #34D399 0%, #16A34A 100%)" // Green
  let solidColor = "#16A34A" // Green

  if (usagePercentage > CRITICAL_THRESHOLD) {
    statusDesc = L("BUDGET_STATUS_CRITICAL")
    strokeColor = "linear-gradient(90deg, #F87171 0%, #DC2626 100%)"
    solidColor = "#DC2626"
  } else if (usagePercentage > WARNING_THRESHOLD) {
    statusDesc = L("BUDGET_STATUS_WARNING")
    strokeColor = "linear-gradient(90deg, #FBBF24 0%, #B45309 100%)" // Orange/yellow
    solidColor = "#B45309"
  }

  return (
    <Card className="township-balance-card">
      {/* Top Header Row */}
      <div className="card-header">
        <div className="header-title-wrapper">
          <h2 className="header-title">
            {L("BUDGET_DASHBOARD_OVERALL_USAGE")}
          </h2>
          <div className="header-subtitle">
            {usagePercentage.toFixed(2)}% {L("BUDGET_DASHBOARD_USED_LOWER")} –{" "}
            {statusDesc}
          </div>
        </div>
        <Tag color={statusColor} className="header-tag">
          ● {statusText}
        </Tag>
      </div>

      {/* Progress Bar with Tick Marks & Labels */}
      <div className="progress-wrapper">
        {/* Labels Row */}
        <div className="labels-row">
          <span className="label-item start">0%</span>
          <span className="label-item value" style={{ left: `${usagePercentage}%` }}>
            {usagePercentage.toFixed(2)}%
          </span>
          <span className="label-item warning" style={{ left: `${WARNING_THRESHOLD}%` }}>
            ⚠️ {WARNING_THRESHOLD}%
          </span>
          <span className="label-item critical" style={{ left: `${CRITICAL_THRESHOLD}%` }}>
            🔴 {CRITICAL_THRESHOLD}%
          </span>
          <span className="label-item end">100%</span>
        </div>

        {/* Progress Bar Bar */}
        <div className="progress-track">
          {/* Fill */}
          <div
            className="progress-fill"
            style={{
              width: `${usagePercentage}%`,
              background: strokeColor,
            }}
          />
          {/* Tick mark at warning threshold */}
          <div className="tick-mark" style={{ left: `${WARNING_THRESHOLD}%` }} />
          {/* Tick mark at critical threshold */}
          <div className="tick-mark" style={{ left: `${CRITICAL_THRESHOLD}%` }} />
        </div>
      </div>

      {/* Details/Legends Row */}
      <div className="legend-row">
        <div className="legend-item">
          <span className="legend-bullet" style={{ color: solidColor }}>●</span>
          <span className="legend-text">
            {L("BUDGET_DASHBOARD_USED_LEGEND")}:{" "}
            <strong style={{ color: solidColor }}>
              {formatNumber(totalUsed)} ({usagePercentage.toFixed(2)}%)
            </strong>
          </span>
        </div>

        <div className="legend-item">
          <span className="legend-bullet" style={{ color: "#9ca3af" }}>●</span>
          <span className="legend-text">
            {L("BUDGET_DASHBOARD_RESERVED_LEGEND")}:{" "}
            <span className="value">
              {formatNumber(reserved)} ({reservedPct.toFixed(2)}%)
            </span>
          </span>
        </div>

        <div className="legend-item">
          <span className="legend-bullet" style={{ color: "#d1d5db" }}>●</span>
          <span className="legend-text">
            {L("BUDGET_DASHBOARD_AVAILABLE_LEGEND")}:{" "}
            <span className="value">
              {formatNumber(totalAvailable)} ({availablePct.toFixed(2)}%)
            </span>
          </span>
        </div>
      </div>
    </Card>
  )
}

export default TownshipBalanceCard
