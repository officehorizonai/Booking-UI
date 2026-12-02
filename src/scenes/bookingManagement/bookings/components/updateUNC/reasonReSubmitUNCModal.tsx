import { Col, Form, Modal, Row } from "antd"
import React, { useEffect, useState } from "react"
import { L } from "@lib/abpUtility"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import FileStore from "@stores/common/fileStore"
import { useIsMobile } from "@lib/helper"
import AppConsts from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import rules from "@utils/validation"
import TextArea from "antd/lib/input/TextArea"
import { BookingStatusEnum } from "@lib/enum"
const { formHorizontalLayout24 } = AppConsts

interface IProps {
  fileStore: FileStore
  detailData: any
  visible: boolean
  beforeOk: any
  onCancel: () => void
  onOk: (cb, formValue) => void
}

const ReasonReSubmitUNCModal = ({
  visible,
  onCancel,
  onOk,
  detailData,
  ...props
}: IProps) => {
  const [files, setFiles] = useState<any>([])
  const isMobile = useIsMobile()
  const [formRef] = Form.useForm()

  const handleCancel = () => {
    onCancel()
  }
  useEffect(() => {
    setFiles([])
    formRef.resetFields()
  }, [visible])
  const handleSave = async () => {
    const filesBody = {
      moduleName:
        detailData?.statusId === BookingStatusEnum.UPDATED_PURCHASE_UNC
          ? "BOOKING_REASON_PURCHASE_UNC"
          : "BOOKING_REASON_DEPOSITED_UNC",
      uniqueId: detailData?.uniqueId,
      descriptions: [...files].map((item) => item?.description),
    }
    await formRef.validateFields().then(async (values: any) => {
      if (props.beforeOk) {
        await props.beforeOk()
      }
      await onOk(async () => {
        await props.fileStore.uploadDocumentWithModuleName(
          [...files]?.map((item) => item?.file),
          filesBody
        )
        onCancel()
      }, values)
    })
  }

  const getPrevStatugetReasonForResubmitRequestKeysChanges = (
    currentStatus: BookingStatusEnum
  ) => {
    switch (currentStatus) {
      case BookingStatusEnum.UPDATED_PURCHASE_UNC:
        return "waitingForSubmitPurchaseUNCReason";

      case BookingStatusEnum.UPDATED_DEPOSITED_UNC:
        return "waitingForSubmitDepositedUNCReason"

      case BookingStatusEnum.UPDATED_DEPOSIT_SLIP:
        return "waitingForSubmitDepositSlipReason"

      default:
        return "waitingForSubmitPurchaseUNCReason"
    }
  }

  const beforeUploadFile = (file) => {
    setFiles([...files, file])
  }
  return (
    <Modal
      title={
        <div className="flex center-content text-large text-primary mb-2">
          {detailData?.statusId == BookingStatusEnum.UPDATED_DEPOSIT_SLIP ? L("RESUBMIT_DEPOSIT_SLIP_MODAL_TITLE") : L("RESUBMIT_UNC_MODAL_TITLE")}
        </div>
      }
      open={visible}
      width={isMobile ? undefined : "60%"}
      style={{ top: isMobile ? 8 : 20 }}
      onOk={handleSave}
      onCancel={handleCancel}
      okText={L("BTN_SEND")}
      cancelText={L("BTN_CANCEL")}
      destroyOnClose={true}
      footer={(_, { OkBtn, CancelBtn }) => (
        <div className="flex center-content gap-1">
          <CancelBtn />
          <OkBtn />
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
              name={
                // detailData?.statusId === BookingStatusEnum.UPDATED_PURCHASE_UNC
                //   ? "waitingForSubmitPurchaseUNCReason"
                //   : "waitingForSubmitDepositedUNCReason"
                getPrevStatugetReasonForResubmitRequestKeysChanges(detailData?.statusId)
              }
              rules={[...rules.required, ...rules.longText]}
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
  )
}
export default ReasonReSubmitUNCModal
