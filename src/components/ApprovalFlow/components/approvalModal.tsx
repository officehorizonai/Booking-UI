import React, { useRef, useState } from "react"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"

import { Button, Col, Form, Modal, Row } from "antd"
import { L } from "@lib/abpUtility"
import { LeftCircleOutlined } from "@ant-design/icons"
import AppConsts from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import ApprovalStore from "@stores/approval/approvalStore"
import { RequestStatusEnum } from "@lib/enum"
import TextArea from "antd/es/input/TextArea"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import rules from "@utils/validation"
const { formHorizontalLayout2 } = AppConsts

type Props = {
  id: any
  visible: boolean
  onCancel: () => void
  onOk: any
  approvalStore: ApprovalStore
}

const ApprovalModal = inject(Stores.ApprovalStore)(
  observer(({ visible, ...props }: Props) => {
    const formRef = useRef<any>(null)
    const [files, setFiles] = useState<any>([])

    const handleSave = async (status?) => {
      await formRef.current?.validateFields().then(async (values: any) => {
        await props.approvalStore.updateRequestStatus(
          {
            requestId: props.id,
            status: status,
            ...values,
          },
          files
        )

        props.onOk && (await props.onOk())
        handleClose()
      })
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      setFiles([])
      props.onCancel()
    }
    const beforeUploadFile = (file) => {
      setFiles([...files, file])
    }

    return (
      <>
        <Modal
          title={
            <div className="flex center-content text-large text-primary mb-2">
              {L("APPROVAL_REQUEST_SEND_REQUEST")}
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
              <Button
                onClick={() => handleSave(RequestStatusEnum.REJECTED)}
                className="button-reject"
              >
                {L("APPROVAL_FLOW_REJECT")}
              </Button>
              <Button
                onClick={() => handleSave(RequestStatusEnum.APPROVED)}
                className="button-approve"
              >
                {L("APPROVAL_FLOW_APPROVE")}
              </Button>
            </div>
          )}
        >
          <Form
            ref={formRef}
            layout="horizontal"
            validateMessages={validateMessages}
            {...formHorizontalLayout2}
          >
            <Row gutter={[16, 8]}>
              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("APPROVAL_FLOW_NOTE")}
                  name="note"
                  rules={rules.longText}
                  {...{
                    labelCol: {
                      lg: { span: 4 },
                    },
                    wrapperCol: {
                      lg: { span: 24 },
                    },
                  }}
                >
                  <TextArea rows={3} />
                </Form.Item>
              </Col>
              <Col sm={{ span: 4 }} />
              <Col sm={{ span: 20 }}>
                <UploadMultipleDocument
                  maxFile={5}
                  maxSize={5}
                  totalSize={50}
                  moduleName={"ContractEvent"} // Name module được cung cấp từ BE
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

export default withRouter(ApprovalModal)
