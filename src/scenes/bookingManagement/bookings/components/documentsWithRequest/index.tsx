import { InboxOutlined } from "@ant-design/icons/lib"
import { Col, Form, Input, Row, Upload, message } from "antd"
import { useEffect, useRef, useState, useCallback } from "react"
import { inject, observer } from "mobx-react"
import { L, LError, LNotification } from "@lib/abpUtility"
import Modal from "antd/lib/modal"
import { validateMessages } from "@lib/validation"
import { fileTypeGroup } from "@lib/appconst"
import OfficeFileViewer from "@components/FileUploadV2/OfficeFileViewer"
import PdfViewer from "@components/FileUploadV2/PdfFileViewer"
import withRouter from "@components/Layout/Router/withRouter"
import FileStore from "@stores/common/fileStore"
import Stores from "@stores/storeIdentifier"
import TableFileDocument from "@components/UploadMultipleDocument/TableFileDocument"
import TxtFileViewer from "@components/FileUploadV2/TxtReview"

const { Dragger } = Upload
const confirm = Modal.confirm

export function getBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = (error) => reject(error)
  })
}
interface IProps {
  moduleName: string // Name module được cung cấp từ BE
  parentId?: string
  requestId?: any
  visible?: any
  fileStore: FileStore
  acceptedFileTypes?: string[]
  maxFile?: number // Validate file size in Mb
  maxSize?: number // Validate file size in Mb
  totalSize?: number
  disabled?: boolean
  multiple?: boolean
  filterByModuleName?: boolean
  notUpload?: boolean
  notDelete?: boolean
  ignoreModule?: string[]
  beforeUploadFile?: (files) => void
}
const DocumentsWithRequest = inject(Stores.FileStore)(
  observer((props: IProps) => {
    const formRef = useRef<any>(null)
    const [files, setFiles] = useState<any[]>([])
    const [combineFileTypes] = useState(props.acceptedFileTypes?.join(","))
    const [previewImage, setPreviewImage] = useState("")
    const [typeReview, setTypeReview] = useState<any>(undefined)
    const [previewVisible, setPreviewVisible] = useState(false)
    const [previewVisiblePDFFile, setPreviewVisiblePDFFile] = useState(false)
    const [previewVisibleOfficeFile, setPreviewVisibleOfficeFile] =
      useState(false)
    const [totalSize, setTotalSize] = useState<any>(
      props.totalSize ? props.totalSize : 20
    )
    const [isShowEditFile, setIsShowEditFile] = useState(false)
    const [fileDocument, setFileDocument] = useState<any>(null)

    const initFiles = useCallback(async () => {
      if (!props.parentId) {
        setFiles([])
        return
      }
      let requestFiles: any = props.requestId
        ? await props.fileStore.getDocumentsByRequestId(props.requestId)
        : []

      const result: any = await props.fileStore.getFiles(props.parentId)
      let res = props.filterByModuleName
        ? result.filter((i) => i.moduleName === props.moduleName)
        : result

      // Logic ignore modules
      if (props.ignoreModule && props.ignoreModule?.length > 0) {
        res = res.filter((i) => !props.ignoreModule?.includes(i.moduleName))
        requestFiles = requestFiles.filter(
          (i) => !props.ignoreModule?.includes(i.moduleName)
        )
      }

      setFiles([...requestFiles, ...res])
    }, [props.parentId, props.fileStore])

    useEffect(() => {
      initFiles()
    }, [props.parentId, props.visible])

    const handleRemoveFile = async (file) => {
      confirm({
        title: LNotification("DO_YOU_WANT_TO_DELETE_FILE"),
        content: LNotification("DELETE_FILE_NOT_RECOVERY"),
        okText: L("BTN_YES"),
        cancelText: L("BTN_NO"),
        onOk: async () => {
          setTotalSize(
            (Number(totalSize) - Number(file.size / 1024 / 1024)).toFixed(2)
          )
          if (file.id) {
            await props.fileStore.delete(file.guid)
            setFiles((prev) => prev.filter((item) => item.guid !== file.guid))
            return
          }
          const index = files.indexOf(file)
          const newFileList = files.slice()
          newFileList.splice(index, 1)
          setFiles(newFileList)
        },
      })
    }

    const handleBeforeUploadFile = async (file) => {
      const fileList = [...files]
      if (props.maxSize && props.maxSize < file.size / 1024 / 1024) {
        message.warning(LError("MAX_FILE_SIZE_UPLOAD_{0}_MB", props.maxSize))
        return false
      }
      if (file?.size / 1024 / 1025 > totalSize) {
        message.warning(LError("MAX_SIZE_REMAIN_UPLOAD_{0}", totalSize))
        return
      } else {
        setTotalSize(
          (Number(totalSize) - Number(file.size / 1024 / 1024)).toFixed(2)
        )
      }
      if (props.maxFile && props.maxFile <= fileList.length) {
        message.warning(LError("MAX_FILE_UPLOAD_{0}", props.maxFile))
        return false
      }
      const extension = `.${file.name?.split(".").pop()}`
      if (
        !extension ||
        (props.acceptedFileTypes &&
          props.acceptedFileTypes.findIndex(
            (fileType) => fileType === extension
          ) === -1)
      ) {
        message.warning(LError("UNACCEPTED_FILE_TYPE_{0}", extension))
        return false
      }
      return true
    }

    const handleAddDocument = () => {
      const form = formRef.current

      form.validateFields().then(async (values: any) => {
        fileDocument.description = values?.description
        const newFiles = [...files, fileDocument]
        setFiles(newFiles)

        handleUploadDocument(fileDocument.originFileObj ?? fileDocument, {
          name: fileDocument?.name,
          description: values?.description,
        })
        setIsShowEditFile(false)
      })
    }

    const handleUploadDocument = async (file, documentFile) => {
      if (props.beforeUploadFile) {
        await props.beforeUploadFile({
          file: file,
          description: documentFile,
        })
      } else {
        const body = {
          moduleName: props.moduleName,
          uniqueId: props.parentId,
          descriptions: [documentFile],
        }
        await props.fileStore.uploadDocumentWithModuleName([file], body)
        initFiles()
      }
    }

    const onChange = async (info) => {
      const { file } = info
      if (!(await handleBeforeUploadFile(file))) {
        return
      }
      setFileDocument(file)
      setIsShowEditFile(true)
      formRef.current?.resetFields()
    }

    const handleCancelAddDocument = () => {
      setFileDocument(undefined)
      setFiles([...files])
      setIsShowEditFile(false)
      formRef.current?.resetFields()
    }

    const handleDownload = async (file) => {
      try {
        // Nếu file đã có downloadUrl, tải trực tiếp
        const url = file.downloadUrl || file.url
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
      const extension = `.${file.name?.split(".").pop()}`
      const findOffice = fileTypeGroup.office.find(
        (element) => element === extension
      )
      const findPdf = fileTypeGroup.pdf.find((element) => element === extension)
      if (findPdf) {
        setPreviewVisiblePDFFile(true)
        setPreviewImage(file.url || file.preview)
      } else if (findOffice) {
        setPreviewVisibleOfficeFile(true)
        setPreviewImage(file.url || file.preview)
      } else {
        if (!file.url && !file.preview) {
          file.preview = await getBase64(file.originFileObj)
        }
        setPreviewImage(file.url || file.preview)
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

    const { multiple, disabled } = props

    return (
      <div>
        {!props.notUpload && (
          <Dragger
            multiple={multiple || false}
            onRemove={handleRemoveFile}
            onChange={onChange}
            fileList={[]}
            disabled={disabled}
            style={{ marginBottom: 8 }}
            beforeUpload={() => false}
          >
            <div>
              <InboxOutlined
                style={{ fontSize: "250%", color: "#6ebac4", marginTop: -10 }}
              />
              <br />
              <label style={{ fontWeight: 600 }}>{L("FILE_INSTRUCTION")}</label>
              <br />
              <label>
                {props.acceptedFileTypes && props.acceptedFileTypes.length
                  ? L("FILE_ACCEPTED_FILE_TYPE_{0}", combineFileTypes)
                  : ""}
              </label>
            </div>
          </Dragger>
        )}
        <TableFileDocument
          files={files}
          parentId={props.parentId}
          notDelete={props.notDelete}
          handleRemoveFile={handleRemoveFile}
          handleDownload={handleDownload}
          handlePreview={handlePreview}
        />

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
            layout={"vertical"}
            validateMessages={validateMessages}
            size="middle"
          >
            <Row gutter={[16, 0]} style={{ height: "200px" }}>
              <Col sm={{ span: 24, offset: 0 }}>
                <label>{L("NAME_DOCUMENT_ORIGIN")}</label>
                <Input.TextArea disabled value={fileDocument?.name} />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <Form.Item
                  label={L("DISCRIPTION_DOCUMENT_ORIGIN")}
                  name="description"
                >
                  <Input />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>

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
      </div>
    )
  })
)

export default withRouter(DocumentsWithRequest)
