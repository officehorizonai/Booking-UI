import React, { useEffect, useState } from "react"

import withRouter from "@components/Layout/Router/withRouter"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import { L } from "@lib/abpUtility"
import { BookingStatusEnum } from "@lib/enum"
import FileStore from "@stores/common/fileStore"
import Stores from "@stores/storeIdentifier"
import { Card, Col, Row } from "antd"
import { inject, observer } from "mobx-react"
import { docBookingTypeMaps } from "../updateUNC/uploadDocDepositModal"

interface IProps {
  fileStore: FileStore
  parentId?: any
  tabKey?: any
  tabSelected?: any
  statusBooking?: number
}

const BookingDocuments: React.FC<IProps> = inject(Stores.FileStore)(
  observer(({ tabSelected, tabKey, parentId, statusBooking, ...props }) => {
    const [files, setFiles] = useState<any[]>([])

    useEffect(() => {
      if (tabSelected === tabKey) {
        getFiles()
      }
    }, [tabSelected, tabKey, parentId])

    const getFiles = async () => {
      const result: any = await props.fileStore.getFiles(parentId)
      setFiles(result)
    }

    return (
      <Card>
        <Row gutter={[8, 8]}>
          <Col sm={{ span: 24 }} className="mt-2">
            <strong className="text-primary">
              {L("BOOKING_DETAIL_BOOKING_DOCUMENT")}
            </strong>
          </Col>
          <Col sm={{ span: 24 }}>
            <UploadMultipleDocument
              moduleName={"BOOKING"}
              filterByModuleName
              parentId={parentId}
            />
          </Col>{" "}
          <Col sm={{ span: 24 }} className=" mt-2">
            <strong className="text-primary">
              {L("BOOKING_DETAIL_UNC_PURCHASE_DOCUMENT")}
            </strong>
          </Col>
          <Col sm={{ span: 24 }}>
            <UploadMultipleDocument
              filterByModuleName
              notUpload
              notDelete={
                statusBooking === BookingStatusEnum.APPROVED_DEPOSIT_SLIP
              }
              moduleName={"BOOKING_UNC"}
              parentId={parentId}
              files={files}
            />
          </Col>
          <Col sm={{ span: 24 }}>
            <strong className="text-primary">
              {L("BOOKING_DETAIL_UNC_DEPOSIT_DOCUMENT")}
            </strong>
          </Col>
          <Col sm={{ span: 24 }}>
            <UploadMultipleDocument
              filterByModuleName
              notUpload
              notDelete={
                statusBooking === BookingStatusEnum.APPROVED_DEPOSIT_SLIP
              }
              moduleName={"DEPOSIT_UNC"}
              parentId={parentId}
              files={files}
            />
          </Col>
          {docBookingTypeMaps.map((docType, index) => (
            <>
              <Col
                sm={{ span: 24 }}
                className=" mt-2"
                key={"t" + docType.value}
              >
                <div className="flex column">
                  <strong className="text-primary">
                    {" "}
                    {index + 1}. {L(docType.label)}{" "}
                  </strong>
                  <div className="text-mute" style={{ whiteSpace: "pre-line" }}>
                    {L(docType.sub)}
                  </div>
                </div>
              </Col>
              <Col sm={{ span: 24 }} className="mt-2" key={"d" + docType.value}>
                <UploadMultipleDocument
                  filterByModuleName
                  notUpload
                  notDelete={
                    statusBooking === BookingStatusEnum.APPROVED_DEPOSIT_SLIP
                  }
                  moduleName={docType.value.toUpperCase()}
                  parentId={parentId}
                  files={files}
                />
              </Col>
            </>
          ))}
        </Row>
      </Card>
    )
  })
)

export default withRouter(BookingDocuments)
