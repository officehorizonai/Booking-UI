import { DownloadOutlined, InboxOutlined } from "@ant-design/icons"
import { L, LNotification } from "@lib/abpUtility"
import { Button, Divider, Modal } from "antd"
import Dragger from "antd/es/upload/Dragger"
import React from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import ImportStore from "@stores/common/importStore"
import { notifyError, notifySuccess } from "@lib/helper"
import { last } from "lodash"
import withRouter from "@components/Layout/Router/withRouter"
type Props = {
  moduleId: any
  visible: boolean
  onCancel: any
  importStore: ImportStore
}

const ImportDataExcel = inject(Stores.ImportStore)(
  observer(({ importStore, visible, onCancel, ...props }: Props) => {
    const [fileSelect, setFileSelect] = React.useState<File | null>(null)
    const [fileName, setFileName] = React.useState<string>("")

    const downloadTemplate = async () => {
      await importStore.getTemplateWithModule(props.moduleId)
    }

    const handleFileChange = (fileUpload) => {
      const { fileList, file } = fileUpload
      const latestFile: any = last(fileList) || {}

      setFileSelect(latestFile.originFileObj)
      setFileName(file?.name)
    }

    const handleUpload = async () => {
      try {
        if (!fileSelect)
          return notifyError(L("ERROR"), L("FILE_IMPORT_FILE_REQUIRED"))

        // call api upload
        await importStore.importExcel(fileSelect, props.moduleId)
        notifySuccess(
          LNotification("SUCCESS"),
          LNotification(L("FILE_IMPORTED_FILE_SUCCESS"))
        )

        setFileSelect(null)
        setFileName("")
        onCancel()
      } catch (e) {
        console.log(e)
      }
    }

    return (
      <Modal
        open={visible}
        destroyOnClose
        title={L("FILE_IMPORT_MODAL_TITLE")}
        cancelText={L("BTN_CANCEL")}
        onCancel={() => {
          setFileSelect(null)
          setFileName("")
          onCancel()
        }}
        onOk={handleUpload}
        footer={[
          <>
            <Button
              onClick={() => {
                setFileSelect(null)
                setFileName("")
                onCancel()
              }}
            >
              {L("BTN_CANCEL")}
            </Button>
            <Button
              type="primary"
              onClick={handleUpload}
              loading={importStore.isLoading}
            >
              {L("BTN_SAVE")}
            </Button>
          </>,
        ]}
      >
        <div className="mt-3">
          <Dragger
            name="file"
            accept=".xls, .xlsx"
            beforeUpload={() => false}
            onChange={handleFileChange}
            showUploadList={false}
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">{L("FILE_IMPORT_DESCRIPTION")}</p>
          </Dragger>
        </div>
        {fileName && (
          <span style={{ lineHeight: 2 }}>
            {L("NAME_UPLOADED_FILE")} <b>{fileName}</b>
          </span>
        )}
        <Divider />
        <Button
          type="primary"
          style={{ width: "100%" }}
          shape="round"
          loading={importStore.isLoading}
          onClick={downloadTemplate}
        >
          {L("DOWNLOAD_TEMPLATE")}
          <DownloadOutlined style={{ fontSize: "130%" }} />
        </Button>
      </Modal>
    )
  })
)
export default withRouter(ImportDataExcel)
