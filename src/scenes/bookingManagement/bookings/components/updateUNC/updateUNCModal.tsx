import { Col, message, Modal, Row } from "antd"
import React, { useEffect, useState } from "react"
import { L, LError } from "@lib/abpUtility"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import FileStore from "@stores/common/fileStore"
import { useIsMobile } from "@lib/helper"
import { BookingStatusEnum } from "@lib/enum"

interface IProps {
  fileStore: FileStore
  detailData: any
  visible: boolean
  onCancel: () => void
  onOk: (cb) => void
}

const UpdateUNCModal = ({
  visible,
  onCancel,
  onOk,
  detailData,
  ...props
}: IProps) => {
  const [files, setFiles] = useState<any>([])
  const isMobile = useIsMobile()

  const handleCancel = () => {
    onCancel()
  }
  useEffect(() => {
    setFiles([])
  }, [visible])
  const handleSave = async () => {
    if (files && files.length && detailData?.uniqueId) {
      const filesBody = {
        moduleName:
          detailData?.statusId ==
          BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC
            ? "BOOKING_UNC"
            : "DEPOSIT_UNC",
        uniqueId: detailData?.uniqueId,
        descriptions: [...files].map((item) => item?.description),
      }

      await onOk(async () => {
        await props.fileStore.uploadDocumentWithModuleName(
          [...files]?.map((item) => item?.file),
          filesBody
        )
        onCancel()
      })
    } else {
      message.warning(LError("BOOKING_UNC_EMPTY_FILE"))
      // await onOk(async () => onCancel())
    }
  }

  const beforeUploadFile = (file) => {
    setFiles([...files, file])
  }
  return (
    <Modal
      title={
        <div className="flex center-content text-large text-primary mb-2">
          {L("UPDATE_UNC_MODAL_TITLE")}
        </div>
      }
      open={visible}
      width={isMobile ? undefined : "60%"}
      style={{ top: isMobile ? 8 : 20 }}
      onOk={handleSave}
      onCancel={handleCancel}
      okText={L("BTN_UPDATE_UNC")}
      cancelText={L("BTN_CANCEL")}
      destroyOnClose={true}
      footer={(_, { OkBtn, CancelBtn }) => (
        <div className="flex center-content gap-1">
          <CancelBtn />
          <OkBtn />
        </div>
      )}
    >
      <Row gutter={16}>
        <Col sm={{ span: 24 }}>
          <UploadMultipleDocument
            moduleName={
              detailData?.statusId ==
              BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC
                ? "BOOKING_UNC"
                : "DEPOSIT_UNC"
            }
            visible={visible}
            beforeUploadFile={beforeUploadFile}
          />
        </Col>
      </Row>
    </Modal>
  )
}
export default UpdateUNCModal
