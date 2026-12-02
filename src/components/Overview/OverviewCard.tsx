// components/InfoCard.tsx
import React from "react"
import { Card, Typography } from "antd"
import { UsergroupDeleteOutlined } from "@ant-design/icons"
import { formatNumber } from "@lib/helper"

const { Text, Title } = Typography

interface IProps {
  title: string
  value?: number
  valueCustom?: any
  color?: string // optional hex/rgb/color name
  icon?: any // optional hex/rgb/color name
}

const OverviewCard: React.FC<IProps> = ({
  title,
  value = 0,
  color = "#1890ff",
  icon,
  valueCustom = undefined,
}) => {
  return (
    <Card style={{ borderRadius: 0 }} className="ant-card">
      <div className="flex space-between center-items card-item">
        <div className="flex column">
          <Text type="secondary">{title}</Text>
          <Title level={3} style={{ margin: 0 }}>
            {valueCustom ? valueCustom : formatNumber(value)}
          </Title>
        </div>
        <div
          style={{
            color: color,
            backgroundColor: `${color}21`,
            padding: 6,
            borderRadius: 8,
          }}
        >
          {icon ?? <UsergroupDeleteOutlined />}
        </div>
      </div>
    </Card>
  )
}

export default OverviewCard
