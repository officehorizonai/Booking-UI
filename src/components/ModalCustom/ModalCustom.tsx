import { L } from "@lib/abpUtility"
import { Button, Modal } from "antd"
import "./style.less"
import { CloseOutlined } from "@ant-design/icons"

const ModalCustom = ({
  isOpen,
  onClose,
  onOk,
  title,
  children,
  width = 400,
  style,
  showFooter = true,
}: {
  isOpen: boolean
  onClose?: () => void
  onOk?: () => void
  title: string
  children: React.ReactNode
  width?: number
  style?: any
  showFooter?: boolean
}) => {
  return (
    <Modal
      style={{ ...style, top: 10 }}
      width={width}
      className="modal-custom"
      title={
        <div className="modal-title flex justify-content-between">
          {title}
          <CloseOutlined onClick={onClose} />
        </div>
      }
      open={isOpen}
      closable={false}
      onCancel={onClose}
      footer={
        showFooter
          ? [
              <div
                className="d-flex justify-content-end pr-3 pb-2"
                key="footer"
              >
                <Button
                  key="cancel"
                  className="bg-close text-white mr-1"
                  onClick={onClose}
                >
                  {L("BTN_CLOSE")}
                </Button>
                <Button key="submit" type="primary" onClick={onOk}>
                  {L("BTN_SAVE")}
                </Button>
              </div>,
            ]
          : []
      }
    >
      {children}
    </Modal>
  )
}

export default ModalCustom
