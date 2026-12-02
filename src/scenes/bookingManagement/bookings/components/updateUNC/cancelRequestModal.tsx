import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"

import { Button, Col, Form, Modal, Row } from "antd"
import { L } from "@lib/abpUtility"
import { LeftCircleOutlined } from "@ant-design/icons"
import AppConsts from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import TextArea from "antd/es/input/TextArea"
import rules from "@utils/validation"
import Stores from "@stores/storeIdentifier"
import FileStore from "@stores/common/fileStore"
import { v4 as uuid } from "uuid"
import BookingStore from "@stores/booking/bookingStore"
import { BookingStatusEnum } from "@lib/enum"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import { useIsMobile } from "@lib/helper"
const { formHorizontalLayout24 } = AppConsts

type Props = {
  detailData: any
  visible: boolean
  bookingStore: BookingStore
  fileStore: FileStore
  onCancel: () => void
  onOk: () => void
}

const ApprovalBookingModal = inject(
  Stores.BookingStore,
  Stores.FileStore
)(
  observer(
    ({
      visible,
      detailData,
      onOk,
      onCancel,
      bookingStore,
      ...props
    }: Props) => {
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
          await bookingStore.updateBookingStatus({
            id: detailData?.id,
            statusId: BookingStatusEnum.CANCEL_REQUEST,
            uniqueId: uniqueId,
            ...values,
          })
          if (files && files.length) {
            const filesBody = {
              moduleName: "BOOKING_REQUEST",
              uniqueId: uniqueId,
              descriptions: [...files].map((item) => item?.description),
            }

            await props.fileStore.uploadDocumentWithModuleName(
              [...files]?.map((item) => item?.file),
              filesBody
            )
          }

          onOk()
          handleClose()
        })
      }

      const handleClose = () => {
        formRef.resetFields()
        onCancel()
      }
      const beforeUploadFile = (file) => {
        setFiles([...files, file])
      }
      return (
        <>
          <Modal
            title={
              <div className="flex column center-items mb-2">
                <span className="text-large text-primary">
                  {L("CANCEL_REQUEST_TITLE_MODAL")}
                </span>
                <span className="text-small text-gray">
                  {L("CANCEL_REQUEST_CONTENT_MODAL")}
                </span>
              </div>
            }
            width={isMobile ? undefined : "60%"}
            style={{ top: isMobile ? 8 : 20 }}
            open={visible}
            onCancel={handleClose}
            cancelText={<LeftCircleOutlined />}
            destroyOnClose={true}
            confirmLoading={bookingStore.detailLoading}
            closeIcon={false}
            footer={(_, { OkBtn, CancelBtn }) => (
              <div className="flex center-content gap-1">
                <CancelBtn />
                <Button
                  loading={bookingStore.detailLoading}
                  onClick={() => handleSave()}
                  type="primary"
                >
                  {L("CANCEL_REQUEST_BTN_SEND")}
                </Button>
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
                    label={L("BOOKING_REQUEST_REASON")}
                    name="reason"
                    rules={[...rules.longText, ...rules.required]}
                  >
                    <TextArea rows={4} />
                  </Form.Item>
                </Col>
                <Col sm={{ span: 24 }}>
                  <UploadMultipleDocument
                    moduleName={"BOOKING_REQUEST"}
                    notShowOldFiles={true}
                    visible={visible}
                    // parentId={detailData?.uniqueId}
                    beforeUploadFile={beforeUploadFile}
                  />
                </Col>
              </Row>
            </Form>
          </Modal>
        </>
      )
    }
  )
)

export default withRouter(ApprovalBookingModal)
