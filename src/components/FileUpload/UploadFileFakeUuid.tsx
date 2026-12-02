import { Upload, message } from "antd"
import { LoadingOutlined, PlusOutlined } from "@ant-design/icons"
import * as React from "react"
import { inject, observer } from "mobx-react"
import Stores from "../../stores/storeIdentifier"
import SessionStore from "../../stores/sessionStore"
import { L, LError } from "../../lib/abpUtility"
import fileService from "@services/common/fileService"
import { v4 as uuid } from "uuid"

export interface IAvatarUploadProps {
  sessionStore?: SessionStore
  initImageUrl?: string
  disabled?: boolean
  handleAfterUpload?: (imageUrl: string) => void
}

export interface IAvatarUploadState {
  loading: boolean
  imageUrl?: string
}

@inject(Stores.SessionStore)
@observer
class UploadFileFakeUuid extends React.Component<
  IAvatarUploadProps,
  IAvatarUploadState
> {
  state = {
    loading: false,
    imageUrl: this.props.initImageUrl,
  }

  async componetnDidMount() {
    this.initAvatar()
  }

  async componentDidUpdate(prevProps) {
    if (this.props.initImageUrl !== prevProps.initImageUrl) {
      // Only init again if edit case
      this.setState({
        imageUrl: this.props.initImageUrl,
        loading: false,
      })
    }
  }

  initAvatar = async () => {
    this.setState({
      imageUrl: this.props.initImageUrl ?? "",
      loading: false,
    })
  }

  beforeUpload = (file) => {
    const isLt2M = file.size / 1024 / 1024 < 2
    if (!isLt2M) {
      message.error(LError("MAX_FILE_SIZE_{0}", "2Mb"))
      return false
    }

    this.handleUpload(file)
    return false
  }

  handleUpload = async (file) => {
    this.setState({ loading: true })
    try {
      const formData = new FormData()
      formData.append("image", file)

      const response = await fileService.uploadImgProposal(uuid(), formData)

      const imageUrl = response.fileUrl
      if (this.props.handleAfterUpload) {
        this.props.handleAfterUpload(imageUrl)
      }

      this.setState({
        imageUrl: imageUrl,
        loading: false,
      })
    } catch (error) {
      console.log(error)
    }
  }

  render() {
    const { imageUrl, loading } = this.state
    const uploadButton = (
      <button style={{ border: 0, background: "none" }} type="button">
        {loading ? <LoadingOutlined /> : <PlusOutlined />}
        <div style={{ marginTop: 8 }}>{L("UPLOAD")}</div>
      </button>
    )

    return (
      <>
        <Upload
          accept="image/*"
          disabled={this.props.disabled}
          name="avatar"
          listType="picture-card"
          className="avatar-uploader"
          showUploadList={false}
          beforeUpload={(file) => this.beforeUpload(file)}
          style={{ width: "20px", height: "20px" }}
        >
          {imageUrl ? (
            <img
              draggable={false}
              src={imageUrl}
              alt="avatar"
              style={{ width: "100%" }}
            />
          ) : (
            uploadButton
          )}
        </Upload>
      </>
    )
  }
}

export default UploadFileFakeUuid
