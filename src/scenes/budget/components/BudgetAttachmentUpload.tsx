import { InboxOutlined, FileOutlined } from "@ant-design/icons"
import { L, LError } from "@lib/abpUtility"
import { renderDateTime } from "@lib/helper"
import {
  Button,
  Col,
  Form,
  Input,
  Modal,
  Table,
  Tag,
  Upload,
  message,
} from "antd"
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react"
import { validateMessages } from "@lib/validation"

const { Dragger } = Upload
const confirm = Modal.confirm

export type PendingFile = {
  uid: string
  file: File
  fileName: string
  description?: string
  fileSize: number
  contentType: string
}

export type AttachmentUploadRef = {
  uploadPendingFiles: (parentId: string) => Promise<void>
  hasPendingFiles: () => boolean
}

type SavedFile = {
  id: string
  fileName: string
  description?: string
  fileSize?: number
  uploadedBy?: string
  creationTime?: string
  [key: string]: any
}

type Props = {
  /** When provided: fetch & upload directly. When absent: queue pending files */
  parentId?: string
  /** Called to fetch existing attachments. Only used when parentId is set */
  onFetchFiles?: (parentId: string) => Promise<SavedFile[]>
  /** Called when user confirms upload of a single file (has parentId) */
  onUploadFile?: (parentId: string, file: File, description?: string) => Promise<void>
  /** Called when user deletes a saved attachment */
  onDeleteFile?: (parentId: string, fileId: string) => Promise<void>
  disabled?: boolean
  /** Show the upload dragger. Defaults to true */
  canUpload?: boolean
  /** Show delete button on saved files. Defaults to true */
  canDelete?: boolean
  maxFile?: number
  maxSize?: number // MB
  acceptedFileTypes?: string[]
  showDescription?: boolean
}

const BudgetAttachmentUpload = forwardRef<AttachmentUploadRef, Props>(
  (
    {
      parentId,
      onFetchFiles,
      onUploadFile,
      onDeleteFile,
      disabled,
      canUpload = true,
      canDelete = true,
      maxFile,
      maxSize,
      acceptedFileTypes,
      showDescription = true,
    },
    ref
  ) => {
    const formRef = useRef<any>(null)
    const [savedFiles, setSavedFiles] = useState<SavedFile[]>([])
    const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([])
    const [uploading, setUploading] = useState(false)
    const [isShowNameModal, setIsShowNameModal] = useState(false)
    const [pendingRawFile, setPendingRawFile] = useState<File | null>(null)

    const fetchSaved = async () => {
      if (!parentId || !onFetchFiles) return
      try {
        const res = await onFetchFiles(parentId)
        setSavedFiles(res || [])
      } catch (e) {
        console.error(e)
      }
    }

    useEffect(() => {
      if (parentId) {
        fetchSaved()
        setPendingFiles([])
      }
    }, [parentId])

    // Exposed via ref
    useImperativeHandle(ref, () => ({
      uploadPendingFiles: async (id: string) => {
        if (pendingFiles.length === 0 || !onUploadFile) return
        setUploading(true)
        try {
          for (const pf of pendingFiles) {
            await onUploadFile(id, pf.file, pf.description)
          }
          setPendingFiles([])
        } finally {
          setUploading(false)
        }
      },
      hasPendingFiles: () => pendingFiles.length > 0,
    }))

    const validateFile = (file: File): boolean => {
      if (maxSize && file.size / 1024 / 1024 > maxSize) {
        message.warning(LError("MAX_FILE_SIZE_UPLOAD_{0}_MB", maxSize))
        return false
      }
      const allFiles = [...savedFiles, ...pendingFiles]
      if (maxFile && allFiles.length >= maxFile) {
        message.warning(LError("MAX_FILE_UPLOAD_{0}", maxFile))
        return false
      }
      if (acceptedFileTypes && acceptedFileTypes.length > 0) {
        const ext = `.${file.name.split(".").pop()?.toLowerCase()}`
        if (!acceptedFileTypes.includes(ext)) {
          message.warning(LError("UNACCEPTED_FILE_TYPE_{0}", ext))
          return false
        }
      }
      return true
    }

    const handleDraggerChange = (info: any) => {
      const { file } = info
      if (!validateFile(file)) return
      setPendingRawFile(file)
      setIsShowNameModal(true)
      formRef.current?.resetFields()
    }

    const handleConfirmAdd = () => {
      // Bật loading NGAY khi bấm OK, trước cả form.validateFields()
      setUploading(true)
      formRef.current
        ?.validateFields()
        .then(async (values: any) => {
          if (!pendingRawFile) {
            setUploading(false)
            return
          }
          const description = values.description || ""

          if (parentId && onUploadFile) {
            // Direct upload
            try {
              await onUploadFile(parentId, pendingRawFile, description)
              await fetchSaved()
            } catch (e) {
              console.error(e)
              message.error(L("BUDGET_UPLOAD_FAILED") || "Upload thất bại")
            } finally {
              setUploading(false)
            }
          } else {
            // Pending mode
            const pf: PendingFile = {
              uid: `${Date.now()}-${pendingRawFile.name}`,
              file: pendingRawFile,
              fileName: pendingRawFile.name,
              description,
              fileSize: pendingRawFile.size,
              contentType: pendingRawFile.type || "application/octet-stream",
            }
            setPendingFiles((prev) => [...prev, pf])
            setUploading(false)
          }

          setPendingRawFile(null)
          setIsShowNameModal(false)
          formRef.current?.resetFields()
        })
        .catch(() => {
          // Validation thất bại -> tắt loading để không kẹt nút OK
          setUploading(false)
        })
    }

    const handleCancelAdd = () => {
      setPendingRawFile(null)
      setIsShowNameModal(false)
      formRef.current?.resetFields()
    }

    const handleDeleteSaved = (file: SavedFile) => {
      confirm({
        title: L("DO_YOU_WANT_TO_DELETE_FILE") || "Bạn có muốn xóa file này?",
        okText: L("BTN_YES"),
        cancelText: L("BTN_NO"),
        onOk: async () => {
          if (!parentId || !onDeleteFile) return
          try {
            await onDeleteFile(parentId, file.id)
            setSavedFiles((prev) => prev.filter((f) => f.id !== file.id))
          } catch (e) {
            console.error(e)
          }
        },
      })
    }

    const handleRemovePending = (uid: string) => {
      setPendingFiles((prev) => prev.filter((f) => f.uid !== uid))
    }

    const savedColumns = [
      {
        title: L("DOCUMENT_NAME"),
        dataIndex: "fileName",
        key: "fileName",
        render: (text: string) => (
          <span>
            <FileOutlined style={{ marginRight: 6, color: "#1890ff" }} />
            {text}
          </span>
        ),
      },
      showDescription && {
        title: L("DOCUMENT_DESCRIPTION"),
        dataIndex: "description",
        key: "description",
        render: (v: string) => <div style={{ maxWidth: 150 }}>
          {v}
        </div>,
      },
      {
        title: L("FILE_SIZE"),
        dataIndex: "fileSize",
        key: "fileSize",
        width: 110,
        render: (s: number) => (s ? `${(s / 1024).toFixed(1)} KB` : "--"),
      },
      {
        title: L("DOCUMENT_CREATED_BY"),
        dataIndex: "uploadedBy",
        key: "uploadedBy",
        width: 140,
        render: (t: string) => t || "--",
      },
      {
        title: L("DOCUMENT_CREATED_DATE"),
        dataIndex: "creationTime",
        key: "creationTime",
        width: 155,
        render: (v: string) => (v ? renderDateTime(v) : "--"),
      },
      !canDelete && {
        title: L("DOCUMENT_ACTION"),
        key: "action",
        width: 150,
        align: "center" as const,
        render: (_: any, record: SavedFile) => (
          <Button
            size="small"
            danger
            type="text"
            onClick={() => handleDeleteSaved(record)}
          >
            {L("PROMOTIONS_COL_DELETE") || "Xóa"}
          </Button>
        ),
      },
    ].filter(Boolean) as any[]

    const pendingColumns = [
      {
        title: L("DOCUMENT_NAME"),
        dataIndex: "fileName",
        key: "fileName",

        render: (text: string) => (
          <div className="flex " >
            <FileOutlined style={{ marginRight: 6, color: "#faad14" }} />
            <div style={{ marginRight: 6, maxWidth: 150 }}>
              <span className="text-truncate-3">
                {text}
              </span>
            </div>
            <Tag color="orange" style={{ fontSize: 11, height: "fit-content" }}>
              Chưa lưu
            </Tag>
          </div >
        ),
      },
      showDescription && {
        title: L("DOCUMENT_DESCRIPTION"),
        dataIndex: "description",
        key: "description",

        render: (v: string) => <div style={{ maxWidth: 350 }}>
          <span title={v} className="text-truncate-3">
            {v}
          </span>
        </div>,
      },
      {
        title: L("FILE_SIZE"),
        dataIndex: "fileSize",
        key: "fileSize",
        width: 110,
        render: (s: number) => (s ? `${(s / 1024).toFixed(1)} KB` : "--"),
      },
      {
        title: L("DOCUMENT_ACTION"),
        key: "action",
        width: 150,
        align: "center" as const,
        render: (_: any, record: PendingFile) => (
          <Button
            size="small"
            danger
            type="text"
            onClick={() => handleRemovePending(record.uid)}
          >
            {L("PROMOTIONS_COL_DELETE") || "Xóa"}
          </Button>
        ),
      },
    ].filter(Boolean) as any[]

    const combineFileTypes = acceptedFileTypes?.join(",")

    return (
      <div>
        {!disabled && canUpload && (
          <Dragger
            multiple={false}
            onChange={handleDraggerChange}
            fileList={[]}
            disabled={disabled || uploading}
            style={{ marginBottom: 12 }}
            beforeUpload={() => false}
          >
            <div className="flex center-content center-items gap-2">
              <InboxOutlined style={{ fontSize: "250%", color: "#6ebac4" }} />
              <div>
                <label style={{ fontWeight: 600 }}>{L("FILE_INSTRUCTION")}</label>
                <br />
                <label>
                  {acceptedFileTypes && acceptedFileTypes.length
                    ? L("FILE_ACCEPTED_FILE_TYPE_{0}", combineFileTypes)
                    : ""}
                </label>
              </div>
            </div>
          </Dragger>
        )}

        {/* Pending files */}
        {pendingFiles.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 600, color: "#faad14", marginBottom: 6 }}>
              {L("ATTACHMENT_PENDING")}
            </div>
            <Table
              dataSource={pendingFiles}
              columns={pendingColumns}
              rowKey="uid"
              pagination={false}
              scroll={{ x: true }}
              size="small"
            />
          </div>
        )}

        {/* Saved files — only show when parentId exists */}
        {parentId && (
          <Table
            dataSource={savedFiles}
            columns={savedColumns}
            rowKey="id"
            pagination={false}
            scroll={{ x: true }}
            size="middle"
            locale={{ emptyText: L("NO_DATA_DOC_FOUND") }}
          />
        )}

        {/* Name/Description modal */}
        <Modal
          title={L("CHANGE_NAME_DOCUMENT")}
          open={isShowNameModal}
          onOk={handleConfirmAdd}
          onCancel={handleCancelAdd}
          okText={L("UPLOAD_DOCUMENT")}
          confirmLoading={uploading}
          maskClosable={false}
          zIndex={2000}
        >
          <Form
            ref={formRef}
            layout="vertical"
            validateMessages={validateMessages}
          >
            <Col span={24} style={{ marginBottom: 12 }}>
              <label>{L("NAME_DOCUMENT_ORIGIN")}</label>
              <Input disabled value={pendingRawFile?.name} />
            </Col>
            {showDescription && (
              <Col span={24}>
                <Form.Item label={L("DISCRIPTION_DOCUMENT_ORIGIN")} name="description">
                  <Input.TextArea rows={3} />
                </Form.Item>
              </Col>
            )}
          </Form>
        </Modal>
      </div>
    )
  }
)

export default BudgetAttachmentUpload
