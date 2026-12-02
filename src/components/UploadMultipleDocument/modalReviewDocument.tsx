import { Col, Modal, Row } from "antd"
import React, { useEffect } from "react"
import { L } from "@lib/abpUtility"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import FileStore from "@stores/common/fileStore"
import withRouter from "@components/Layout/Router/withRouter"

interface IProps {
  fileStore: FileStore
  uniqueId: any
  visible: boolean
  onCancel: () => void
}

const ModalReviewDocument = ({
  visible,
  onCancel,
  uniqueId,
  ...props
}: IProps) => {
  const handleCancel = () => {
    onCancel()
  }
  useEffect(() => {}, [visible])

  return (
    <Modal
      title={
        <div className="flex center-content text-large text-primary mb-2">
          {L("DOCUMMENT_REVIEW_MODAL_TITLE")}{" "}
        </div>
      }
      open={visible}
      width={"60%"}
      onCancel={handleCancel}
      cancelText={L("BTN_CLOSE")}
      destroyOnClose={true}
      footer={(_, { OkBtn, CancelBtn }) => (
        <div className="flex center-content gap-1">
          <CancelBtn />
        </div>
      )}
    >
      <Row gutter={16}>
        <Col sm={{ span: 24 }}>
          <UploadMultipleDocument parentId={uniqueId} visible={visible} />
        </Col>
      </Row>
    </Modal>
  )
}
export default withRouter(ModalReviewDocument)
