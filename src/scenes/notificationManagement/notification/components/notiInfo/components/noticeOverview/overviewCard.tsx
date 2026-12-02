// components/InfoCard.tsx
import React from "react"
import { Card, Typography } from "antd"
import { UsergroupDeleteOutlined } from "@ant-design/icons"
import { formatNumber } from "@lib/helper"

const { Text, Title } = Typography

interface IProps {
  title: string
  value: number
  color?: string // optional hex/rgb/color name
}

const OverviewCard: React.FC<IProps> = ({
  title,
  value = 0,
  color = "#1890ff",
}) => {
  return (
    <Card style={{ borderRadius: 0 }} className="ant-card">
      <div className="flex space-between center-items card-item">
        <div className="flex column">
          <Text type="secondary">{title}</Text>
          <Title level={3} style={{ margin: 0 }}>
            {formatNumber(value)}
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
          <UsergroupDeleteOutlined style={{ fontSize: 36 }} />
        </div>
      </div>
    </Card>
  )
}

export default OverviewCard
