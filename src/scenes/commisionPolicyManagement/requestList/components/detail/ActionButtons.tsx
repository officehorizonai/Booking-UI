import { EditOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { Button, Space } from "antd"
import React from "react"

type Props = {
  onEdit: () => void
}

const ActionButtons: React.FC<Props> = ({ onEdit }) => {
  return (
    <div>
      <Space>
        <Button type="primary" danger icon={<EditOutlined />} onClick={onEdit}>
          {L("BTN_EDIT")}
        </Button>
      </Space>
    </div>
  )
}

export default ActionButtons
