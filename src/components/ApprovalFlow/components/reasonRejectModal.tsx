import React, { useEffect } from "react"
import { Col, Modal, Row } from "antd"
import { LeftCircleOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { renderDateTime } from "@lib/helper"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import ApprovalStore from "@stores/approval/approvalStore"
import withRouter from "@components/Layout/Router/withRouter"

type Props = {
  requestId: any
  approvalStore: ApprovalStore
  visible: boolean
  onCancel: () => void
}

const ReasonRejectModal = inject(Stores.ApprovalStore)(
  observer(({ approvalStore, requestId, visible, onCancel }: Props) => {
    const handleClose = () => {
      onCancel()
    }

    useEffect(() => {
      if (visible && requestId) {
        getData()
      }
    }, [visible])
    const getData = async () => {
      approvalStore.getRejectReason({ requestId })
    }
    const { rejectReason } = approvalStore
    return (
      <Modal
        title={
          <div
            className="flex center-content text-large text-primary mb-2"
            style={{ color: "#d4380d", fontWeight: 600 }}
          >
            {L("RESON_REJECT_TITLE")}
          </div>
        }
        width={"60%"}
        open={visible}
        onCancel={handleClose}
        cancelText={<LeftCircleOutlined />}
        closeIcon={false}
        footer={(_, { OkBtn, CancelBtn }) => (
          <div className="flex right-content gap-1">
            <CancelBtn />
          </div>
        )}
      >
        <Row gutter={[0, 24]}>
          <Col span={24}>
            <Row>
              <Col span={8} style={{ color: "#444" }}>
                {L("RESON_REJECT_PERFORM_TIME")}
              </Col>
              <Col span={16} style={{ fontWeight: 500 }}>
                {renderDateTime(rejectReason?.creationTime)}
              </Col>
            </Row>
            <Row>
              <Col span={8} style={{ color: "#444" }}>
                {L("RESON_REJECT_PERFORMER")}
              </Col>
              <Col span={16} style={{ fontWeight: 500 }}>
                {rejectReason?.creatorUser?.displayName}
              </Col>
            </Row>
            <Row>
              <Col span={8} style={{ color: "#444" }}>
                {L("RESON_REJECT_CONTENT")}
              </Col>
              <Col span={16} style={{ whiteSpace: "pre-line" }}>
                {rejectReason?.comment}
              </Col>
            </Row>
          </Col>
        </Row>
      </Modal>
    )
  })
)

export default withRouter(ReasonRejectModal)
