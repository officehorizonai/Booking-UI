import { InboxOutlined } from "@ant-design/icons/lib"
import { Col, Form, Input, Row, Upload, message } from "antd"
import { useEffect, useMemo, useRef, useState } from "react"
import { inject, observer } from "mobx-react"
import { L, LError, LNotification } from "@lib/abpUtility"
import Modal from "antd/lib/modal"
import TableFileDocument from "./TableFileDocument"
import { validateMessages } from "@lib/validation"
import { fileTypeGroup } from "@lib/appconst"
import OfficeFileViewer from "@components/FileUploadV2/OfficeFileViewer"
import PdfViewer from "@components/FileUploadV2/PdfFileViewer"
import FileStore from "@stores/common/fileStore"
import Stores from "@stores/storeIdentifier"
import TxtFileViewer from "@components/FileUploadV2/TxtReview"
import FormTextArea from "@components/FormItem/FormTextArea"
import withRouter from "@components/Layout/Router/withRouter"

const { Dragger } = Upload
const confirm = Modal.confirm

function getBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })
}

interface IProps {
  moduleName: string // Name module được cung cấp từ BE
  parentId?: string
  visible?: any
  fileStore?: FileStore
  acceptedFileTypes?: string[]
  maxFile?: number // Validate max number of files
  maxSize?: number // Validate individual file size in Mb
  totalSize?: number // Max total remaining size in Mb (default 20)
  disabled?: boolean
  multiple?: boolean
  filterByModuleName?: boolean
  notUpload?: boolean
  notDelete?: boolean
  beforeUploadFile?: (files: { file: File; description: any; moduleName: string }) => Promise<void>
  files?: any[]
}

const UploadMultipleDocument = inject(Stores.FileStore)(
  observer((props: IProps) => {
    const formRef = useRef<any>(null)
    const [files, setFiles] = useState<any[]>([])
    const [previewImage, setPreviewImage] = useState("")
    const [previewVisible, setPreviewVisible] = useState(false)
    const [typeReview, setTypeReview] = useState<string | undefined>(undefined)
    const [previewVisiblePDFFile, setPreviewVisiblePDFFile] = useState(false)
    const [previewVisibleOfficeFile, setPreviewVisibleOfficeFile] = useState(false)
    const [remainingSize, setRemainingSize] = useState<number>(props.totalSize ?? 20)
    const [isShowEditFile, setIsShowEditFile] = useState(false)
    const [fileDocument, setFileDocument] = useState<any>(null)

    const combineFileTypes = useMemo(
      () => props.acceptedFileTypes?.join(","),
      [props.acceptedFileTypes]
    )

    const initFiles = async () => {
      if (props.files) {
        setFiles(props.files)
        return
      }
      if (!props.parentId) {
        setFiles([])
        return
      }
      const result: any = await props.fileStore!.getFiles(props.parentId)
      setFiles(result ?? [])
    }

    useEffect(() => {
      initFiles()
    }, [props.parentId, props.visible, props.files])

    const handleRemoveFile = async (file: any) => {
      confirm({
        title: LNotification("DO_YOU_WANT_TO_DELETE_FILE"),
        content: LNotification("DELETE_FILE_NOT_RECOVERY"),
        okText: L("BTN_YES"),
        cancelText: L("BTN_NO"),
        onOk: async () => {
          setRemainingSize((prev) =>
            parseFloat((prev + file.size / 1024 / 1024).toFixed(2))
          )
          if (file.id) {
            await props.fileStore!.delete(file.guid)
            setFiles((prev) => prev.filter((item) => item.guid !== file.guid))
          } else {
            setFiles((prev) => prev.filter((item) => item !== file))
          }
        },
      })
    }

    // Returns true if the file passes all validations
    const validateFile = (file: File): boolean => {
      if (props.maxSize && file.size / 1024 / 1024 > props.maxSize) {
        message.warning(LError("MAX_FILE_SIZE_UPLOAD_{0}_MB", props.maxSize))
        return false
      }
      if (file.size / 1024 / 1024 > remainingSize) {
        message.warning(LError("MAX_SIZE_REMAIN_UPLOAD_{0}", remainingSize))
        return false
      }
      if (props.maxFile && props.maxFile <= files.length) {
        message.warning(LError("MAX_FILE_UPLOAD_{0}", props.maxFile))
        return false
      }
      const extension = `.${file.name?.split(".").pop()}`
      if (
        !extension ||
        (props.acceptedFileTypes &&
          !props.acceptedFileTypes.includes(extension))
      ) {
        message.warning(LError("UNACCEPTED_FILE_TYPE_{0}", extension))
        return false
      }
      return true
    }

    const handleAddDocument = () => {
      formRef.current?.validateFields().then(async (values: any) => {
        const description = values?.description
        const uploadedFile = { ...fileDocument, description }
        const newFiles = [...files, uploadedFile]
        setFiles(newFiles)

        await handleUploadDocument(fileDocument.originFileObj ?? fileDocument, {
          name: fileDocument?.name,
          description,
        })

        // Deduct size after successful queue
        setRemainingSize((prev) =>
          parseFloat((prev - fileDocument.size / 1024 / 1024).toFixed(2))
        )

        setIsShowEditFile(false)
        formRef.current?.resetFields()
      })
    }

    const handleUploadDocument = async (file: File, documentFile: any) => {
      if (props.beforeUploadFile) {
        await props.beforeUploadFile({
          file,
          description: documentFile,
          moduleName: props.moduleName,
        })
      } else {
        const body = {
          moduleName: props.moduleName,
          uniqueId: props.parentId,
          descriptions: [documentFile],
        }
        await props.fileStore!.uploadDocumentWithModuleName([file], body)
        initFiles()
      }
    }

    const onChange = async (info: any) => {
      const { file } = info
      if (!validateFile(file)) {
        return
      }
      setFileDocument(file)
      setIsShowEditFile(true)
      formRef.current?.resetFields()
    }

    const handleCancelAddDocument = () => {
      setFileDocument(undefined)
      setIsShowEditFile(false)
      formRef.current?.resetFields()
    }

    const handleDownload = async (file: any) => {
      const url = file.downloadUrl || file.url
      if (!url) {
        message.error("Không tìm thấy đường dẫn file!")
        return
      }
      try {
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
      } catch {
        message.error("Tải file thất bại!")
      }
    }

    const handlePreview = async (file: any) => {
      const extension = `.${file.name?.split(".").pop()}`
      const isOffice = fileTypeGroup.office.includes(extension)
      const isPdf = fileTypeGroup.pdf.includes(extension)

      if (isPdf) {
        setPreviewImage(file.url || file.preview)
        setPreviewVisiblePDFFile(true)
      } else if (isOffice) {
        setPreviewImage(file.url || file.preview)
        setPreviewVisibleOfficeFile(true)
      } else {
        if (!file.url && !file.preview) {
          file.preview = await getBase64(file.originFileObj)
        }
        setPreviewImage(file.url || file.preview)
        setTypeReview(extension)
        setPreviewVisible(true)
      }
    }

    const handleCancelPreview = () => {
      setPreviewVisible(false)
      setPreviewVisiblePDFFile(false)
      setPreviewVisibleOfficeFile(false)
      setPreviewImage("")
    }

    const { multiple, disabled } = props

    return (
      <div>
        {!props.notUpload && (
          <Dragger
            multiple={multiple || false}
            onChange={onChange}
            fileList={[]}
            disabled={disabled}
            style={{ marginBottom: 8 }}
            beforeUpload={() => false}
          >
            <div className="flex center-content center-items gap-2">
              <InboxOutlined style={{ fontSize: "250%", color: "#6ebac4" }} />
              <div>
                <label style={{ fontWeight: 600 }}>{L("FILE_INSTRUCTION")}</label>
                <br />
                {props.acceptedFileTypes?.length ? (
                  <label>{L("FILE_ACCEPTED_FILE_TYPE_{0}", combineFileTypes)}</label>
                ) : null}
              </div>
            </div>
          </Dragger>
        )}

        <TableFileDocument
          files={
            props.filterByModuleName
              ? files.filter((i) => i.moduleName === props.moduleName)
              : files
          }
          parentId={props.parentId}
          notDelete={props.notDelete}
          handleRemoveFile={handleRemoveFile}
          handleDownload={handleDownload}
          handlePreview={handlePreview}
        />

        {/* Add document modal */}
        <Modal
          title={L("CHANGE_NAME_DOCUMENT")}
          open={isShowEditFile}
          onOk={handleAddDocument}
          onCancel={handleCancelAddDocument}
          okText={L("UPLOAD_DOCUMENT")}
          zIndex={2000}
        >
          <Form
            ref={formRef}
            layout="vertical"
            validateMessages={validateMessages}
            size="middle"
          >
            <Row gutter={[16, 0]}>
              <Col sm={{ span: 24, offset: 0 }}>
                <label>{L("NAME_DOCUMENT_ORIGIN")}</label>
                <Input disabled value={fileDocument?.name} />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <FormTextArea
                  label={L("DISCRIPTION_DOCUMENT_ORIGIN")}
                  name="description"
                  rows={3}
                  maxRows={6}
                />
              </Col>
            </Row>
          </Form>
        </Modal>

        {/* Image / txt preview */}
        <Modal
          open={previewVisible}
          title={L("REVIEW")}
          footer={null}
          onCancel={handleCancelPreview}
          zIndex={2000}
        >
          {typeReview === ".txt" ? (
            <TxtFileViewer src={previewImage} />
          ) : (
            <img alt="preview" style={{ width: "100%" }} src={previewImage} />
          )}
        </Modal>

        {/* PDF preview */}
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
            style={{ overflow: "hidden", maxHeight: "88vh" }}
          >
            <PdfViewer src={previewImage} />
          </div>
        </Modal>

        {/* Office file preview */}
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
      </div>
    )
  })
)

export default withRouter(UploadMultipleDocument)
