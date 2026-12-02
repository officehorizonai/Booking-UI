import { InboxOutlined } from "@ant-design/icons/lib"
import { Col, Form, Input, Row, Upload, message } from "antd"
import _ from "lodash"
import { useEffect, useRef, useState } from "react"

import { L, LError, LNotification } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import Modal from "antd/lib/modal"
import TableFileDocument from "./TableFileDocument"

import FormTextArea from "@components/FormItem/FormTextArea"
import fileService from "@services/common/fileService"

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
  visible?: any
  acceptedFileTypes?: string[]
  maxFile?: number // Validate file size in Mb
  maxSize?: number // Validate file size in Mb
  totalSize?: number
  disabled?: boolean
  filterByModuleName?: boolean
  notUpload?: boolean
  notDelete?: boolean
  beforeUploadFile?: (files) => void
  files?: any[]
}
const UploadMultipleDocument = (props: IProps) => {
  const formRef = useRef<any>(null)
  const [files, setFiles] = useState<any[]>([])
  const [combineFileTypes] = useState(props.acceptedFileTypes?.join(","))

  const [totalSize, setTotalSize] = useState<any>(
    props.totalSize ? props.totalSize : 20
  )
  const [isShowEditFile, setIsShowEditFile] = useState(false)
  const [fileDocument, setFileDocument] = useState<any>(null)

  useEffect(() => {
    if (props.beforeUploadFile && !_.isEqual(files, props.files)) {
      console.log("beforeUploadFile", props.files, files)
      props.beforeUploadFile(files)
    }
  }, [files])

  useEffect(() => {
    // Compare arrays with lodash if props.files exists
    if (props.files && !_.isEqual(files, props.files)) {
      console.log("props.files", props.files, files)
      setFiles(props.files)
    }
  }, [props.parentId, props.visible, props.files])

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
          await fileService.delete(file?.guid)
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
      fileDocument.descriptions = {
        description: values?.description ?? "",
        name: fileDocument?.name,
      }
      fileDocument.moduleName = props.moduleName

      fileDocument.file = fileDocument.originFileObj || fileDocument
      const newFiles = [...files, fileDocument]
      setFiles(newFiles)

      // handleUploadDocument(fileDocument.originFileObj ?? fileDocument, {
      //   name: fileDocument?.name,
      //   description: values?.description,
      // })
      setIsShowEditFile(false)
    })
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

  // const handleDownload = (file) => {
  //   window.open(file.downloadUrl, "_blank")
  // }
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

  const { disabled } = props

  return (
    <div>
      {!props.notUpload && (
        <Dragger
          onRemove={handleRemoveFile}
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
              <label>
                {props.acceptedFileTypes && props.acceptedFileTypes.length
                  ? L("FILE_ACCEPTED_FILE_TYPE_{0}", combineFileTypes)
                  : ""}
              </label>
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
    </div>
  )
}

export default UploadMultipleDocument
