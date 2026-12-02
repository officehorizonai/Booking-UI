import { EditOutlined } from "@ant-design/icons"
import ConfirmReason from "@components/Modals/ConfirmReason"
import { isGranted, L } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import { Button, Dropdown, Space } from "antd"
import React, { useState } from "react"
import {
  CheckedCircle,
  DeleteIcon,
  DotsVerticalIcon,
  PaperAirplaneIcon,
} from "./Icons"

type Props = {
  onEdit: () => void
  onEndCommission: (dienGiai: string) => void
  onApprove?: (isDuyet: boolean, dienGiai: string) => Promise<void>
  onCommitActionContract?: () => void
  onDuplicate: () => void
  onDelete: () => void
  isSendApproval?: boolean
  onSendApproval: (reason?: string) => void
  isApprovePending: boolean
  isEndCommissionPending: boolean
}

const ActionButtons: React.FC<Props> = ({
  onEdit,
  onEndCommission,
  onApprove,
  onCommitActionContract,
  onDuplicate,
  onDelete,
  isSendApproval,
  onSendApproval,
  isApprovePending,
  isEndCommissionPending,
}) => {
  const [reasonModalVisible, setReasonModalVisible] = useState(false)
  const [pendingAction, setPendingAction] = useState<{
    type: "approve" | "reject" | "end" | "sendApproval"
    isDuyet?: boolean
  } | null>(null)

  const openReasonModal = (
    type: "approve" | "reject" | "end" | "sendApproval",
    isDuyet?: boolean
  ) => {
    setPendingAction({ type, isDuyet })
    setReasonModalVisible(true)
  }

  const handleReasonConfirm = async (reason: string) => {
    if (pendingAction) {
      if (pendingAction.type === "approve" || pendingAction.type === "reject") {
        await onApprove?.(pendingAction.isDuyet!, reason)
      } else if (pendingAction.type === "end") {
        onEndCommission(reason)
      } else if (pendingAction.type === "sendApproval") {
        onSendApproval(reason)
      }
    }
    setReasonModalVisible(false)
    setPendingAction(null)
  }

  const handleReasonCancel = () => {
    setReasonModalVisible(false)
    setPendingAction(null)
  }

  return (
    <div>
      <Space>
        {isGranted(appPermissions.commission.SubbmitApprove) &&
          isSendApproval && (
            <Button
              style={{ backgroundColor: "#6799e9" }}
              type="primary"
              danger
              onClick={() => openReasonModal("sendApproval", true)} // fake true để k bắt required khi gửi duyệt
            >
              {L("BTN_SENT_APPROVAL")}
            </Button>
          )}

        {isGranted(appPermissions.commission.update) && (
          <Button
            type="primary"
            danger
            icon={<EditOutlined />}
            onClick={onEdit}
          >
            {L("BTN_EDIT")}
          </Button>
        )}

        {isGranted(appPermissions.commission.isEnd) && (
          <Button
            type="primary"
            icon={<DeleteIcon />}
            onClick={() => openReasonModal("end")}
            style={{ backgroundColor: "#EF4444", borderColor: "#EF4444" }}
            loading={isEndCommissionPending}
          >
            {L("BTN_END_COMMISSION")}
          </Button>
        )}

        {isGranted(appPermissions.commission.approve) && onApprove && (
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                {
                  key: "approve",
                  label: L("BTN_APPROVE_ACCEPT"),
                  onClick: () => openReasonModal("approve", true),
                },
                {
                  key: "reject",
                  label: L("BTN_APPROVE_REJECT"),
                  onClick: () => openReasonModal("reject", false),
                },
              ],
            }}
          >
            <Button
              type="primary"
              icon={<PaperAirplaneIcon />}
              style={{ backgroundColor: "#3B82F6", borderColor: "#3B82F6" }}
              loading={isApprovePending}
            >
              {L("BTN_APPROVE")}
            </Button>
          </Dropdown>
        )}

        {isGranted(appPermissions.commission.contract.commit) &&
          onCommitActionContract && (
            <Button
              type="primary"
              icon={<CheckedCircle />}
              onClick={onCommitActionContract}
              style={{ backgroundColor: "#22C55E", borderColor: "#22C55E" }}
            >
              {L("BTN_CLOSE_AGREEMENT")}
            </Button>
          )}

        <Dropdown
          trigger={["click"]}
          menu={{
            items: [
              ...(isGranted(appPermissions.commission.delete)
                ? [
                    {
                      key: "delete",
                      label: L("BTN_DELETE_POLICY"),
                      danger: true,
                      onClick: onDelete,
                    },
                  ]
                : []),
              ...(isGranted(appPermissions.commission.copy)
                ? [
                    {
                      key: "copy",
                      label: L("BTN_COPY_POLICY"),
                      onClick: onDuplicate,
                    },
                  ]
                : []),
            ],
          }}
        >
          <Button
            icon={<DotsVerticalIcon />}
            style={{
              border: "0",
              backgroundColor: "#fff",
            }}
          />
        </Dropdown>
      </Space>

      <ConfirmReason
        confirmMessage={L("PLEASE_ENTER_REASON")}
        title={
          pendingAction?.type === "end"
            ? L("CONFIRM_END_COMMISSION")
            : pendingAction?.isDuyet
            ? L("CONFIRM_APPROVE_TITLE")
            : L("CONFIRM_REJECT_TITLE")
        }
        visible={reasonModalVisible}
        onCancel={handleReasonCancel}
        onOk={handleReasonConfirm}
        reasonRequired={pendingAction?.isDuyet === true ? false : true}
      />
    </div>
  )
}

export default ActionButtons
