import React, { useState, useEffect } from "react"
import { InboxOutlined } from "@ant-design/icons/lib"
import { Spin, Upload, message } from "antd"
import { inject, observer } from "mobx-react"
import Stores from "../../stores/storeIdentifier"
import FileStore from "../../stores/common/fileStore"
import { L, LError, LNotification } from "@lib/abpUtility"
import AppConsts, { documentTypes, fileTypeGroup } from "@lib/appconst"
import Modal from "antd/lib/modal"
import { renderDocuments } from "@components/FileUploadV2/FileDocuments"
import FileImages from "@components/FileUploadV2/FileImages"
import OfficeFileViewer from "./OfficeFileViewer"
import PDFFileViewer from "./PdfFileViewer"
import withRouter from "@components/Layout/Router/withRouter"
import fileService from "@services/common/fileService"
import moment from "moment"
const { documentType } = AppConsts

const { Dragger } = Upload
const confirm = Modal.confirm
interface IFileUploadWrapProps {
  type?: string
  parentId?: string
  fileStore: FileStore
  beforeUploadFile: (file) => boolean
  acceptedFileTypes?: string[]
  maxFile?: number // Validate file size in Mb
  maxSize?: number // Validate file size in Mb
  totalSize?: number
  disabled?: boolean
  multiple?: boolean
  fileDocument?: any[]
  moduleId: any
  height?: number
}

export function getBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = (error) => reject(error)
  })
}

const FileUploadWrapV2 = inject(Stores.FileStore)(
  observer((props: IFileUploadWrapProps) => {
    const [files, setFiles] = useState<any[]>([])
    const [previewImage, setPreviewImage] = useState("")
    const [previewVisible, setPreviewVisible] = useState(false)
    const [previewVisibleOfficeFile, setPreviewVisibleOfficeFile] =
      useState(false)
    const [previewOfficeFile, setPreviewOfficeFile] = useState("")
    const [previewTitle, setPreviewTitle] = useState("")
    const [previewVisiblePDFFile, setPreviewVisiblePDFFile] = useState(false)
    const [previewPDFFile, setPreviewPDFFile] = useState("")
    const [totalSize, setTotalSize] = useState(
      props.totalSize ? props.totalSize : 20
    )
    const [isLoadding, setIsLoadding] = useState(false)

    useEffect(() => {
      if (props.parentId) {
        initFiles()
      } else {
        props.fileStore.emtyCurrentFiles()
      }
    }, [props.parentId, props.fileDocument])
    const initFiles = async () => {
      if (!props.parentId) {
        setFiles([])
        return
      } else {
        setIsLoadding(true)
        await props.fileStore
          .getFiles(props.parentId)
          .finally(() => setIsLoadding(false))
        setFiles(props.fileStore.currentFiles)
      }
    }
    const handleRemoveFile = async (file) => {
      confirm({
        title: LNotification("DO_YOU_WANT_TO_DELETE_FILE"),
        content: LNotification("DELETE_FILE_NOT_RECOVERY"),
        okText: L("BTN_YES"),
        cancelText: L("BTN_NO"),
        onOk: async () => {
          setTotalSize(
            Number(
              (Number(totalSize) + Number(file.size / 1024 / 1024)).toFixed(2)
            )
          )
          if (file.id) {
            await props.fileStore.delete(file.guid).then(initFiles)
          }
        },
      })
    }

    const handleBeforeUploadFile = async (file) => {
      // Validate file size in Mb
      if (props.maxSize && props.maxSize < file.size / 1024 / 1024) {
        message.warning(LError("MAX_FILE_SIZE_UPLOAD_{0}_MB", props.maxSize))
        return false
      }
      if (file?.size / 1024 / 1025 > totalSize) {
        message.warning(LError("MAX_SIZE_REMAIN_UPLOAD_{0}", totalSize))
        return
      } else {
        setTotalSize(
          Number(
            (Number(totalSize) - Number(file.size / 1024 / 1024)).toFixed(2)
          )
        )
      }

      if (props.maxFile && props.maxFile <= files.length) {
        message.warning(LError("MAX_FILE_UPLOAD_{0}", props.maxFile))
        return false
      }

      // Validate file type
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

    const onChange = async (info) => {
      setIsLoadding(true)
      const { file } = info
      if (!(await handleBeforeUploadFile(file))) {
        setIsLoadding(false)
        return
      }
      const formValues = {
        documentName: file?.name,
        documentTypeId: documentType.other,
        uploadDate: moment().toJSON(),
        uniqueId: props.parentId,
      }
      await fileService
        .uploadDocument(props.moduleId, formValues, file)
        .then(initFiles)
        .finally(() => setIsLoadding(false))
    }

    const handleDownload = (file) => {
      window.open(file.downloadUrl, "_blank")
    }

    const handlePreview = async (file) => {
      const extension = `.${file.name?.split(".").pop()}`
      const findOffice = fileTypeGroup.office.find(
        (element) => element === extension
      )
      const findPdf = fileTypeGroup.pdf.find((element) => element === extension)
      if (findPdf) {
        setPreviewVisiblePDFFile(true)

        setPreviewPDFFile(file.url || file.preview)
      } else if (findOffice) {
        setPreviewOfficeFile(file.url || file.preview)
        setPreviewVisibleOfficeFile(true)
        setPreviewTitle(
          file.name || file.url.substring(file.url.lastIndexOf("/") + 1)
        )
      } else {
        if (!file.url && !file.preview) {
          file.preview = await getBase64(file.originFileObj)
        }

        setPreviewImage(file.url || file.preview)
        setPreviewVisible(true)
        setPreviewTitle(
          file.name || file.url.substring(file.url.lastIndexOf("/") + 1)
        )
      }
    }

    const handleCancelPreview = () => {
      setPreviewVisible(false)
      setPreviewImage("")
    }

    const handleCancelPreviewVisibleOfficeFile = () => {
      setPreviewVisibleOfficeFile(false)
      setPreviewOfficeFile("")
    }

    const handleCancelPreviewVisiblePdfFile = () => {
      setPreviewVisiblePDFFile(false)
      setPreviewPDFFile("")
    }

    return (
      <div>
        <Spin spinning={isLoadding}>
          <Dragger
            height={props.height}
            multiple={props.multiple || false}
            onRemove={handleRemoveFile}
            onChange={onChange}
            fileList={[]}
            disabled={props.disabled}
            beforeUpload={() => false}
          >
            <div className="dragger-content h-fit">
              <InboxOutlined
                style={{
                  fontSize: "40px",
                  color: "#6ebac4",
                  marginRight: 10,
                }}
              />
              <div>
                <span style={{ fontWeight: 600 }}>{L("FILE_INSTRUCTION")}</span>
              </div>
            </div>
          </Dragger>
        </Spin>
        <br />
        {props.type === documentTypes.image ? (
          <FileImages
            files={files}
            wrapClass=""
            handleRemoveFile={handleRemoveFile}
          />
        ) : (
          renderDocuments(
            files,
            handlePreview,
            handleDownload,
            handleRemoveFile
          )
        )}
        <Modal
          open={previewVisible}
          title={previewTitle}
          footer={null}
          onCancel={handleCancelPreview}
        >
          <img alt="example" style={{ width: "100%" }} src={previewImage} />
        </Modal>
        <Modal
          className="w-100"
          style={{ top: 20 }}
          open={previewVisiblePDFFile}
          title={""}
          footer={null}
          onCancel={handleCancelPreviewVisiblePdfFile}
        >
          <div
            className="full-width d-flex justify-content-center"
            style={{ overflow: "hiden", maxHeight: "88vh" }}
          >
            <PDFFileViewer src={previewPDFFile} />
          </div>
        </Modal>
        <Modal
          className="w-75"
          open={previewVisibleOfficeFile}
          title={previewTitle}
          footer={null}
          onCancel={handleCancelPreviewVisibleOfficeFile}
        >
          <div
            className="full-width d-flex justify-content-center"
            style={{ overflow: "auto", maxHeight: "70vh" }}
          >
            <OfficeFileViewer src={previewOfficeFile} />
          </div>
        </Modal>
      </div>
    )
  })
)

export default withRouter(FileUploadWrapV2)
