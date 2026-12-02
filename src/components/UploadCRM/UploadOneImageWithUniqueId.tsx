import { Spin, Upload, message } from "antd"
import { AppComponentListBase } from "../AppComponentBase"
import { inject, observer } from "mobx-react"
import Stores from "../../stores/storeIdentifier"
import FileStore from "../../stores/common/fileStore"
import { L, LError, LNotification } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import Modal from "antd/lib/modal"

import withRouter from "@components/Layout/Router/withRouter"
import fileService from "@services/common/fileService"
import moment from "moment"
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons"
import { FileModel } from "@models/File"
const { documentType } = AppConsts

const confirm = Modal.confirm
interface IfilesUploadWrapProps {
  parentId?: string
  initFiles?: any
  fileStore: FileStore
  acceptedFileTypes?: string[]
  maxSize?: number // Validate file size in Mb
  disabled?: boolean
  moduleName: string
}

@inject(Stores.FileStore)
@observer
class UploadOneImageWithUniqueId extends AppComponentListBase<IfilesUploadWrapProps> {
  state = {
    filesUpload: [] as FileModel[],
    previewImage: "",
    isLoadding: false,
  }

  componentDidMount = async () => {
    if (this.props.parentId) {
      await this.initFiles()
    } else {
      this.setState({ filesUpload: [] })
    }
  }

  componentDidUpdate = async (prevProps) => {
    if (prevProps.parentId !== this.props.parentId) {
      await this.initFiles()
    }
  }

  initFiles = async () => {
    if (!this.props.parentId) {
      this.setState({ filesUpload: [] })
      return
    }

    {
      this.setState({ isLoadding: true })
      const listFileFromApi = await fileService
        .get(this.props.parentId)
        .finally(() => this.setState({ isLoadding: false }))
      this.setState({ filesUpload: listFileFromApi })
    }
  }

  handleRemoveFile = async (file) => {
    confirm({
      title: LNotification("DO_YOU_WANT_TO_DELETE_FILE"),
      content: LNotification("DELETE_FILE_NOT_RECOVERY"),
      okText: L("BTN_YES"),
      cancelText: L("BTN_NO"),
      onOk: async () => {
        if (file.id) {
          await this.props.fileStore.delete(file.guid).then(this.initFiles)
        }
      },
    })
  }

  handleBeforeUploadFile = async (file) => {
    // Validate file size in Mb
    if (this.props.maxSize && this.props.maxSize < file.size / 1024 / 1024) {
      message.warning(LError("MAX_FILE_SIZE_UPLOAD_{0}_MB", this.props.maxSize))
      return false
    }

    // Validate file type
    const extension = `.${file.name?.split(".").pop()}`
    if (
      !extension ||
      (this.props.acceptedFileTypes &&
        this.props.acceptedFileTypes.findIndex(
          (fileType) => fileType === extension
        ) === -1)
    ) {
      message.warning(LError("UNACCEPTED_FILE_TYPE_{0}", extension))
      return false
    }

    return true
  }

  onChange = async (info) => {
    this.setState({ isLoadding: true })
    const { file } = info
    if (!(await this.handleBeforeUploadFile(file))) {
      this.setState({ isLoadding: false })
      return
    }
    const formValues = {
      documentName: file?.name,
      documentTypeId: documentType.other,
      uploadDate: moment().toJSON(),
      uniqueId: this.props.parentId,
    }
    if (this.props.parentId) {
      await fileService
        .uploadDocument(this.props.moduleName, formValues, file)
        .then(this.initFiles)
        .finally(() => this.setState({ isLoadding: false }))
    }
  }

  handleDownload = (file) => {
    window.open(file.downloadUrl, "_blank")
  }

  render() {
    const { isLoadding, filesUpload } = this.state

    const uploadButton = (
      <button style={{ border: 0, background: "none" }} type="button">
        {isLoadding ? <LoadingOutlined /> : <PlusOutlined />}
        <div style={{ marginTop: 8 }}>{L("UPLOAD_IMAGE")}</div>
      </button>
    )
    return (
      <div>
        <Spin spinning={isLoadding}>
          <Upload
            listType="picture-card"
            // className="avatar-uploader"
            onRemove={this.handleRemoveFile}
            onChange={this.onChange}
            fileList={[]}
            disabled={this.props.disabled}
            beforeUpload={() => false}
          >
            {filesUpload.length > 0 ? (
              <>
                {filesUpload.map((item) => {
                  return (
                    <img
                      width={102}
                      height={102}
                      style={{ width: "100%", borderRadius: 5 }}
                      src={item?.fileUrl}
                      alt={item?.name}
                    />
                  )
                })}
              </>
            ) : (
              uploadButton
            )}
          </Upload>
        </Spin>
      </div>
    )
  }
}

export default withRouter(UploadOneImageWithUniqueId)
