import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"

import { Button, Col, Form, Modal, Row } from "antd"
import { L } from "@lib/abpUtility"
import { LeftCircleOutlined } from "@ant-design/icons"
import AppConsts from "@lib/appconst"
import { validateMessages } from "@lib/validation"
// import ApprovalStore from "@stores/approval/approvalStore"
import TextArea from "antd/es/input/TextArea"
import rules from "@utils/validation"
import ApprovalStore from "@stores/approval/approvalStore"
import Stores from "@stores/storeIdentifier"
import { RequestStatusEnum } from "@lib/enum"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import FileStore from "@stores/common/fileStore"
import { v4 as uuid } from "uuid"
import { useIsMobile } from "@lib/helper"
const { formHorizontalLayout24 } = AppConsts

type Props = {
  id: any
  visible: boolean
  fileStore: FileStore
  onCancel: () => void
  isCancelRequest: boolean
  onOk: any
  status: any
  beforeOk: any
  approvalStore: ApprovalStore
}

const ApprovalBookingModal = inject(
  Stores.ApprovalStore,
  Stores.FileStore
)(
  observer(({ visible, isCancelRequest, ...props }: Props) => {
    const [formRef] = Form.useForm()
    const isMobile = useIsMobile()

    const [files, setFiles] = useState<any>([])
    useEffect(() => {
      setFiles([])
      formRef.resetFields()
    }, [visible])
    const handleSave = async () => {
      const uniqueId = uuid()
      await formRef.validateFields().then(async (values: any) => {
        // Đảm bảo props.beforeOk() chạy xong hoàn toàn trước khi tiếp tục
        if (props.beforeOk) {
          await props.beforeOk()
        }

        await props.approvalStore.updateRequestStatus(
          {
            requestId: props.id,
            status: props.status,
            uniqueId: uniqueId,
            ...values,
          },
          files,
          uniqueId
        )

        props.onOk && (await props.onOk())
        handleClose()
      })
    }

    const handleClose = () => {
      formRef.resetFields()
      props.onCancel()
    }
    const beforeUploadFile = (file) => {
      setFiles([...files, file])
    }
    const {
      approvalStore: { isLoading },
    } = props
    return (
      <>
        <Modal
          title={
            <div className="flex column center-items mb-2">
              {props.status === RequestStatusEnum.APPROVED && (
                <>
                  <span className="text-large text-primary">
                    {L(
                      `BOOKING_APPROVAL_TITLE_APPROVED${
                        isCancelRequest ? "_CANCEL_REQUEST" : ""
                      }`
                    )}
                  </span>
                  {!isCancelRequest && (
                    <span className="text-small text-gray">
                      {L("BOOKING_APPROVAL_CONTENT_APPROVED")}
                    </span>
                  )}
                </>
              )}
              {props.status === RequestStatusEnum.REJECTED && (
                <span className="text-large text-primary">
                  {L(
                    `BOOKING_APPROVAL_TITLE_REJECTED${
                      isCancelRequest ? "_CANCEL_REQUEST" : ""
                    }`
                  )}
                </span>
              )}
            </div>
          }
          width={isMobile ? undefined : "60%"}
          style={{ top: isMobile ? 8 : 20 }}
          open={visible}
          onCancel={handleClose}
          cancelText={<LeftCircleOutlined />}
          closeIcon={false}
          destroyOnClose={true}
          footer={(_, { OkBtn, CancelBtn }) => (
            <div className="flex center-content gap-1">
              <CancelBtn />
              {props.status === RequestStatusEnum.APPROVED && (
                <Button
                  loading={isLoading}
                  onClick={() => handleSave()}
                  className="button-approve"
                >
                  {L("APPROVAL_FLOW_APPROVE")}
                </Button>
              )}
              {props.status === RequestStatusEnum.REJECTED && (
                <Button
                  loading={isLoading}
                  onClick={() => handleSave()}
                  className="button-reject"
                >
                  {L("APPROVAL_FLOW_REJECT")}
                </Button>
              )}
            </div>
          )}
        >
          <Form
            form={formRef}
            layout="horizontal"
            validateMessages={validateMessages}
            {...formHorizontalLayout24}
          >
            <Row gutter={[16, 8]}>
              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("APPROVAL_FLOW_NOTE")}
                  name="comment"
                  rules={
                    props.status === RequestStatusEnum.REJECTED
                      ? [...rules.longText, ...rules.required]
                      : [...rules.longText]
                  }
                >
                  <TextArea rows={4} />
                </Form.Item>
              </Col>
              <Col sm={{ span: 24 }}>
                <UploadMultipleDocument
                  moduleName={"BOOKING_REQUEST"}
                  // parentId={detailData?.uniqueId}
                  visible={visible}
                  beforeUploadFile={beforeUploadFile}
                />
              </Col>
            </Row>
          </Form>
        </Modal>
      </>
    )
  })
)

export default withRouter(ApprovalBookingModal)
