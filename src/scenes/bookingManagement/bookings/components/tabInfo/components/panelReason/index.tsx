import { useEffect, useState } from "react"

import OfficeFileViewer from "@components/FileUploadV2/OfficeFileViewer"
import PdfViewer from "@components/FileUploadV2/PdfFileViewer"
import TxtFileViewer from "@components/FileUploadV2/TxtReview"
import TableFileDocument from "@components/UploadMultipleDocument/TableFileDocument"
import { L } from "@lib/abpUtility"
import AppConsts, { fileTypeGroup } from "@lib/appconst"
import { BookingStatusEnum } from "@lib/enum"
import fileService from "@services/common/fileService"
import { Card, Col, Form, message, Modal, Row } from "antd"
import TextArea from "antd/es/input/TextArea"
const { formHorizontalLayout24 } = AppConsts
interface IProps {
  detailData?: any
}
export function getBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = (error) => reject(error)
  })
}
const PanelReason = (props: IProps) => {
  const {} = props
  const [previewImage, setPreviewImage] = useState("")
  const [typeReview, setTypeReview] = useState<any>(undefined)
  const [orgFiles, setOrgFiles] = useState<any>([])
  const [previewVisible, setPreviewVisible] = useState(false)
  const [previewVisiblePDFFile, setPreviewVisiblePDFFile] = useState(false)
  const [previewVisibleOfficeFile, setPreviewVisibleOfficeFile] =
    useState(false)
  useEffect(() => {
    if (props.detailData?.id) getFiles()
  }, [props.detailData?.id, props.detailData?.statusId])

  const handleDownload = async (file) => {
    try {
      // Nếu file đã có downloadUrl, tải trực tiếp
      const url = file.downloadUrl || file.fileUrl
      if (!url) {
        message.error("Không tìm thấy đường dẫn file!")
        return
      }
      const response = await fetch(url)
      if (!response.ok) {
        message.error("Không thể tải file từ S3!")
        return
      }
      const blob = await response.blob()
      const link = document.createElement("a")
      link.href = window.URL.createObjectURL(blob)
      link.download = file.name || "download"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(link.href)
    } catch (err) {
      message.error("Tải file thất bại!")
    }
  }

  const handlePreview = async (file) => {
    const extension = `.${file.originalFileName?.split(".").pop()}`
    const findOffice = fileTypeGroup.office.find(
      (element) => element === extension
    )
    const findPdf = fileTypeGroup.pdf.find((element) => element === extension)
    if (findPdf) {
      setPreviewVisiblePDFFile(true)
      setPreviewImage(file.fileUrl || file.preview)
    } else if (findOffice) {
      setPreviewVisibleOfficeFile(true)
      setPreviewImage(file.fileUrl || file.preview)
    } else {
      if (!file.fileUrl && !file.preview) {
        file.preview = await getBase64(file.originFileObj || file.fileUrl)
      }
      setPreviewImage(file.fileUrl || file.preview)
      setPreviewVisible(true)
      setTypeReview(extension)
    }
  }
  const handleCancelPreview = () => {
    setPreviewVisible(false)
    setPreviewVisiblePDFFile(false)
    setPreviewVisibleOfficeFile(false)
    setPreviewImage("")
  }
  const getFiles = async () => {
    const orgFiles = await fileService.get(props.detailData?.uniqueId)
    const moduleName =
      props.detailData?.statusId ===
      BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC
        ? "BOOKING_REASON_PURCHASE_UNC"
        : "BOOKING_REASON_DEPOSITED_UNC"

    setOrgFiles(orgFiles.filter((i: any) => i.moduleName === moduleName))
  }

  const renderReason = () => {
    let isShow = false
    let formName: any = ""
    let files: any = []
    switch (props.detailData?.statusId) {
      case BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC:
        formName = "waitingForSubmitPurchaseUNCReason"
        if (props.detailData?.waitingForSubmitPurchaseUNCReason) {
          isShow = true
        }
        files = orgFiles
        break
      case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC:
        formName = "waitingForSubmitDepositedUNCReason"
        if (props.detailData?.waitingForSubmitDepositedUNCReason) {
          isShow = true
        }
        files = orgFiles
        break
      case BookingStatusEnum.CANCEL_REQUEST:
      case BookingStatusEnum.CANCELLED:
        formName = ["requestDetail", "comment"]
        files = props.detailData?.requestDetail?.files || []
        isShow = true

        break
      case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP:
        formName = "waitingForSubmitDepositSlipReason"
        if (props.detailData?.waitingForSubmitDepositSlipReason) {
          isShow = true
        }
        files = orgFiles
        break
      case BookingStatusEnum.DELAYED_UPDATED_DEPOSIT_SLIP:
        isShow = true

        files = orgFiles
        break
      default:
        isShow = false

        break
    }
    return isShow ? (
      <Card className="mb-2">
        <Row gutter={[8, 8]}>
          <Col sm={{ span: 24 }} className="text-semi-bold">
            {L("BOOKING_DETAIL_REASON_TITLE")}
          </Col>
          <Col sm={{ span: 24 }}>
            {props.detailData?.statusId ===
            BookingStatusEnum.DELAYED_UPDATED_DEPOSIT_SLIP ? (
              <Form.Item
                label={L("BOOKING_DETAIL_REASON")}
                {...formHorizontalLayout24}
              >
                <TextArea
                  value={L("REASON_DELAYED_UPDATED_DEPOSIT_SLIP")}
                  disabled
                  className="area-reason"
                />
              </Form.Item>
            ) : (
              <Form.Item
                label={L("BOOKING_DETAIL_REASON")}
                {...formHorizontalLayout24}
                name={formName}
              >
                <TextArea disabled className="area-reason" />
              </Form.Item>
            )}
          </Col>
          <Col sm={{ span: 24 }}>
            <TableFileDocument
              parentId={true}
              files={files}
              notDelete={true}
              handleDownload={handleDownload}
              handlePreview={handlePreview}
            />
          </Col>
        </Row>
      </Card>
    ) : (
      <></>
    )
  }

  return (
    <>
      {renderReason()}
      <Modal
        open={previewVisible}
        title={L("REVIEW")}
        footer={null}
        onCancel={handleCancelPreview}
        zIndex={2000}
      >
        {typeReview == ".txt" ? (
          <TxtFileViewer src={previewImage} />
        ) : (
          <img alt="example" style={{ width: "100%" }} src={previewImage} />
        )}
      </Modal>
      <Modal
        className="w-100"
        style={{ top: 20 }}
        open={previewVisiblePDFFile}
        title={L("REVIEW")}
        footer={null}
        zIndex={2000}
        onCancel={handleCancelPreview}
      >
        <div
          className="full-width d-flex justify-content-center"
          style={{ overflow: "hiden", maxHeight: "88vh" }}
        >
          <PdfViewer src={previewImage} />
        </div>
      </Modal>
      <Modal
        className="w-75"
        open={previewVisibleOfficeFile}
        title={L("REVIEW")}
        zIndex={2000}
        footer={null}
        onCancel={handleCancelPreview}
      >
        <div
          className="full-width d-flex justify-content-center"
          style={{ overflow: "auto", maxHeight: "70vh" }}
        >
          <OfficeFileViewer src={previewImage} />
        </div>
      </Modal>
    </>
  )
}

export default PanelReason
