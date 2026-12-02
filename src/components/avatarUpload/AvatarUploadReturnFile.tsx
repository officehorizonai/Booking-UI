import { PlusOutlined } from "@ant-design/icons"
import withRouter from "@components/Layout/Router/withRouter"
import { LError } from "@lib/abpUtility"
import fileService from "@services/common/fileService"
import FileStore from "@stores/common/fileStore"
import Stores from "@stores/storeIdentifier"
import { message, Upload } from "antd"
import Modal from "antd/lib/modal/Modal"
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"

interface ImageUploadProps {
  parentId?: any
  fileStore: FileStore
  changeFile?: (files) => void
  acceptedFileTypes?: string[]
  maxFile?: number
  maxSize?: number // Validate file size in Mb
  disabled?: boolean // Validate file size in Mb
  moduleName?: string
  visible?: any
  onSendInfoFile?: (moduleName: string, formValues: any, file: any) => void
}

function getBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = (error) => reject(error)
  })
}

const uploadButton = (
  <div>
    <PlusOutlined />
    <div style={{ marginTop: 8 }}>Upload</div>
  </div>
)

const AvatarUploadReturnFile = inject(Stores.FileStore)(
  observer(
    ({
      disabled = false,
      maxFile = 1,
      parentId,
      ...props
    }: ImageUploadProps) => {
      const [previewVisible, setPreviewVisible] = useState(false)
      const [previewImage, setPreviewImage] = useState("")
      const [previewTitle, setPreviewTitle] = useState("")
      const [files, setFileList] = useState<Array<any>>([])
      useEffect(() => {
        initFiles()
      }, [parentId])

      const initFiles = async () => {
        if (!parentId) {
          setFileList([])
          return
        }

        await props.fileStore.getFiles(parentId)
        setFileList(props.fileStore.currentFiles)
        if (props.changeFile) {
          props.changeFile(props.fileStore.currentFiles)
        }
      }

      const handleBeforeUploadFile = async (file) => {
        if (props.maxSize && props.maxSize < file.size / 1024 / 1024) {
          message.warning(LError("MAX_FILE_SIZE_UPLOAD_{0}_MB", props.maxSize))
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

      const handlePreview = async (file) => {
        if (!file.url && !file.preview) {
          file.preview = await getBase64(file.originFileObj)
        }
        setPreviewVisible(true)
        setPreviewImage(file.url || file.preview)
        setPreviewTitle(
          file.name || file.url.substring(file.url.lastIndexOf("/") + 1)
        )
      }

      const handleChange = async (info) => {
        const { fileList, file } = info
        let validation = true
        if (!(await handleBeforeUploadFile(file))) {
          validation = false
        }
        if (validation) {
          setFileList(fileList)
          if (props.changeFile) {
            props.changeFile(fileList)
          }
        }
        if (parentId) {
          if (parentId && props.moduleName) {
            const formValues = {
              documentName: file?.name,
              uploadDate: dayjs().toJSON(),
              uniqueId: parentId,
            }

            await fileService
              .uploadDocument(props.moduleName, formValues, file)
              .then(initFiles)
          }
        } else {
          const formValues = {
            documentName: file?.name,
            uploadDate: dayjs().toJSON(),
            uniqueId: parentId,
          }
          props.onSendInfoFile &&
            props.onSendInfoFile(props.moduleName ?? "", formValues, file)
        }
      }
      const handleCancel = () => setPreviewVisible(false)
      const handleRemove = async (file) => {
        if (file.id) {
          await props.fileStore.delete(file.guid)
          const newFiles = files

          setFileList(newFiles.filter((item) => item.guid !== file.guid))
          return
        }
      }
      return (
        <div className="w-fit">
          <Upload
            beforeUpload={() => false}
            listType="picture-card"
            fileList={files}
            onPreview={handlePreview}
            onChange={handleChange}
            onRemove={handleRemove}
            disabled={disabled}
            className="justify-content-center"
          >
            {files.length >= maxFile ? null : uploadButton}
          </Upload>
          <Modal
            open={previewVisible}
            title={previewTitle}
            footer={null}
            onCancel={handleCancel}
          >
            <img
              alt="previewImage"
              style={{ width: "100%" }}
              src={previewImage}
            />
          </Modal>
        </div>
      )
    }
  )
)

export default withRouter(AvatarUploadReturnFile)
