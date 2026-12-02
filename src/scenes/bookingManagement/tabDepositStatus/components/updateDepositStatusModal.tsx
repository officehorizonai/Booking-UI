import { Col, Modal, Row } from "antd"
import React, { useEffect, useState } from "react"
import { L } from "@lib/abpUtility"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import FileStore from "@stores/common/fileStore"
import withRouter from "@components/Layout/Router/withRouter"
import { BookingReservationStatusEnum, getOptionsFromEnum } from "@lib/enum"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"

interface IProps {
  fileStore: FileStore
  detailData: any
  nextStatus: any
  visible: boolean
  onCancel: () => void
  onOk: (cb) => void
}
const reservationOption = getOptionsFromEnum(
  BookingReservationStatusEnum,
  "RESERVATION_STATUS"
)
const UpdateDepositStatusModal = inject(Stores.FileStore)(
  observer(
    ({ visible, onCancel, onOk, detailData, nextStatus, ...props }: IProps) => {
      const [files, setFiles] = useState<any>([])
      const [isLoading, setIsLoading] = useState<any>(false)

      const handleCancel = () => {
        onCancel()
      }
      useEffect(() => {
        setFiles([])
      }, [visible])
      const handleSave = async () => {
        setIsLoading(true)
        if (files && files.length && detailData?.uniqueId) {
          const filesBody = {
            moduleName: "BOOKING_DEPOSIT",
            uniqueId: detailData?.uniqueId,
            descriptions: [...files].map((item) => item?.description),
          }

          await onOk(async () => {
            await props.fileStore.uploadDocumentWithModuleName(
              [...files]?.map((item) => item?.file),
              filesBody
            )
            setIsLoading(false)
            onCancel()
          })
        } else {
          await onOk(async () => {
            onCancel()
            setIsLoading(false)
          })
        }
      }

      const beforeUploadFile = (file) => {
        setFiles([...files, file])
      }
      return (
        <Modal
          title={
            <div className="flex center-content text-large text-primary mb-2">
              {L("UPDATE_STATUS_RESERVATION_BOOKING_CONTENT")}{" "}
              {
                reservationOption.find((item) => item.value === nextStatus)
                  ?.label
              }
            </div>
          }
          open={visible}
          width={"60%"}
          onOk={handleSave}
          confirmLoading={isLoading}
          onCancel={handleCancel}
          okText={L("BTN_CONFIRM")}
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
                moduleName={"BOOKING_DEPOSIT"}
                visible={visible}
                beforeUploadFile={beforeUploadFile}
              />
            </Col>
          </Row>
        </Modal>
      )
    }
  )
)
export default withRouter(UpdateDepositStatusModal)
