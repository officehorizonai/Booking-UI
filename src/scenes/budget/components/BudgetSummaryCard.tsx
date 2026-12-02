import React from 'react'
import { Card } from 'antd'

export interface BudgetSummaryCardProps {
  /** Card title (small, uppercase) */
  title: string
  /** Large numeric/text value */
  value: number | string
  /** Subtitle below the value */
  sub: string
  /** Icon emoji or ReactNode shown in icon box */
  icon: React.ReactNode

  // Gradient stops for card background (109.9deg, 3-stop)
  color0: string
  color60: string
  color: string

  /** Border color (rgba) */
  borderColor: string

  /** Text color for title and sub */
  textColor: string
  /** Text color for the value (usually darker) */
  valueColor: string

  /** CSS gradient string for the icon box background */
  iconGradient: string
  /** Box-shadow string for the icon box */
  iconShadow: string

  /** CSS gradient string for the left accent bar */
  accentGradient: string
}

const BudgetSummaryCard: React.FC<BudgetSummaryCardProps> = ({
  title,
  value,
  sub,
  icon,
  color0,
  color60,
  color,
  borderColor,
  textColor,
  valueColor,
  iconGradient,
  iconShadow,
  accentGradient,
}) => {
  return (
    <Card
      className="summary-card"
      style={{
        background: `linear-gradient(109.9deg, ${color0} 0%, ${color60} 60%, ${color} 100%)`,
        border: `1px solid ${borderColor}`,
      }}
    >
      <div className="summary-card-body">
        {/* Left accent gradient bar */}
        <div className="summary-card-accent" style={{ background: accentGradient }} />

        {/* Text block */}
        <div className="summary-card-text">
          <div className="summary-card-title" style={{ color: textColor }}>
            {title}
          </div>
          <div className="summary-card-value" style={{ color: valueColor }}>
            {value}
          </div>
          <div className="summary-card-sub" style={{ color: textColor }}>
            {sub}
          </div>
        </div>

        {/* Icon box */}
        <div
          className="summary-card-icon-box"
          style={{ background: iconGradient, boxShadow: iconShadow }}
        >
          {icon}
        </div>
      </div>
    </Card>
  )
}

export default BudgetSummaryCard
