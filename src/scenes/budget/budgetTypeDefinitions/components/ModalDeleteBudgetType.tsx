import { InfoCircleOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { Button, Modal } from "antd"
import "../../budget.less"

type Props = {
  visible: boolean
  onCancel: () => void
  onConfirm: () => void
  code: string
  loading?: boolean
}

const ModalDeleteBudgetType = ({
  visible,
  onCancel,
  onConfirm,
  code,
  loading,
}: Props) => {
  return (
    <Modal
      open={visible}
      title={
        <span style={{ fontWeight: 700 }}>
          {L("BUDGET_TYPE_DEFINITIONS_MODAL_DELETE_TITLE")}
        </span>
      }
      onCancel={onCancel}
      destroyOnClose
      className="budget-detail-modal"
      width={650}
      maskClosable={false}
      footer={null}
    >
      <div>
        <div
          style={{
            fontWeight: 600,
            color: "#8c111c",
            fontSize: "16px",
            marginBottom: "16px",
          }}
        >
          {L("BUDGET_TYPE_DEFINITIONS_DELETE_QUESTION_{0}", code)}
        </div>
        <div className="budget-modal-hint red"  >
          <InfoCircleOutlined
            style={{ color: "#1890ff", fontSize: "22px", flexShrink: 0 }}
          />
          <div className="hint-content red"  >
            <div>{L("BUDGET_TYPE_DEFINITIONS_DELETE_HINT_1")}</div>
          </div>
        </div>
        <div className="budget-footer-actions">
          <Button className="btn-budget-secondary" onClick={onCancel}>
            {L("BUDGET_DETAIL_CLOSE")}
          </Button>
          <Button
            className="btn-budget-primary"
            onClick={() => onConfirm?.()}
            loading={loading}
            disabled={loading}
          >
            {L("BTN_CONFIRM_DELETE")}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default ModalDeleteBudgetType
