import modalConfirm from "@components/Modal/ModalConfirm"
import UploadMultipleDocumentV2 from "@components/UploadMultipleDocument/UploadMultipleDocumentV2"
import { L, LError } from "@lib/abpUtility"
import {
  BookingDepositTypeEnum,
  DepositDocumentTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import { notifyError, useIsMobile } from "@lib/helper"
import FileStore from "@stores/common/fileStore"
import { Card, Col, Modal, Radio, Row, message } from "antd"
import _ from "lodash"
import { useEffect, useRef, useState } from "react"

const bookingDepositMaps = getOptionsFromEnum(
  BookingDepositTypeEnum,
  "BOOKING_DEPOSIT_TYPE"
)
const depositDocTypeMaps = getOptionsFromEnum(
  DepositDocumentTypeEnum,
  "DEPOSIT_DOC_TYPE",
  false
)
interface IProps {
  fileStore: FileStore
  detailData: any
  visible: boolean
  onCancel: () => void
  onOk: (cb) => void
}

// Component wrapper để handle files change
const ControlledUploadDocument = ({
  docType,
  files,
  onFilesChange,
  moduleName,
  visible,
  ...otherProps
}) => {
  const [internalFiles, setInternalFiles] = useState(files || [])
  const prevFilesRef = useRef(files)

  // Sync props files và internal state khi props thay đổi
  useEffect(() => {
    if (!_.isEqual(internalFiles, files)) {
      setInternalFiles(files || [])
    }
  }, [files])

  // Gửi callback chỉ khi user thực sự thay đổi files (không phải từ props sync)
  useEffect(() => {
    if (!_.isEqual(prevFilesRef.current, internalFiles) && onFilesChange) {
      onFilesChange(internalFiles)
      prevFilesRef.current = internalFiles
    }
  }, [internalFiles, onFilesChange])

  return (
    <UploadMultipleDocumentV2
      moduleName={moduleName}
      visible={visible}
      files={internalFiles}
      beforeUploadFile={(newFiles) => {
        setInternalFiles(newFiles)
      }}
      {...otherProps}
    />
  )
}

const UploadDocDepositModal = ({
  visible,
  onCancel,
  onOk,
  detailData,
  ...props
}: IProps) => {
  // Tạo state riêng cho từng document type
  const [filesByDocType, setFilesByDocType] = useState<{
    [key: string]: any[]
  }>({})
  const [selectedType, setSelectedType] = useState<any>(
    BookingDepositTypeEnum.Individual_1Person
  )
  const [initFilesDone, setInitFilesDone] = useState<any>({})

  const isMobile = useIsMobile()
  const prevVisibleRef = useRef(visible)

  // Reset state khi modal đóng
  useEffect(() => {
    if (prevVisibleRef.current && !visible) {
      setFilesByDocType({})
      setSelectedType(BookingDepositTypeEnum.Individual_1Person)
      setInitFilesDone({})
    }
    prevVisibleRef.current = visible
  }, [visible])

  // Helper function để lấy files của một document type cụ thể
  const getFilesByDocType = (docTypeValue: string | number) => {
    return filesByDocType[docTypeValue.toString()] || []
  }

  // Helper function để clear files của một document type cụ thể
  // const clearFilesByDocType = (docTypeValue: string | number) => {
  //   setFilesByDocType((prev) => {
  //     const newState = { ...prev }
  //     delete newState[docTypeValue.toString()]
  //     return newState
  //   })
  // }

  // Helper function để đếm tổng số files
  const getTotalFilesCount = () => {
    return Object.values(filesByDocType).flat().length
  }

  const handleCancel = () => {
    onCancel()
  }
  useEffect(() => {
    if (visible) {
      getInitFiles()
    }
  }, [visible])

  const getInitFiles = async () => {
    if (detailData?.uniqueId) {
      const allFiles: any = await props.fileStore.getFiles(detailData.uniqueId)
      // Gắn tag indestructible vào từng file khi group
      const groupedFiles = _.groupBy(
        allFiles.map((file) => ({ ...file, indestructible: true })),
        (file) => String(file.moduleName).replace("Deposit_", "")
      )
      setInitFilesDone(groupedFiles)
      setFilesByDocType(groupedFiles)
    }
  }
  const handleSave = async () => {
    const currentDocTypes = docBookingTypeMaps.filter((i) =>
      i.modules.includes(selectedType)
    )

    const missingRequiredDocs = currentDocTypes.filter((docType) => {
      if (!docType.required) return false
      const files = getFilesByDocType(docType.value)
      return !files || files.length === 0
    })

    if (missingRequiredDocs.length > 0) {
      const missingLabels = missingRequiredDocs
        .map((doc) => L(doc.label))
        .join(", ")
      message.error(
        L("REQUIRED_DOCUMENTS_MISSING") ||
          `Vui lòng upload tài liệu bắt buộc: ${missingLabels}`
      )
      return
    }

    const totalFiles = getTotalFilesCount()
    if (!detailData?.uniqueId || totalFiles === 0) {
      message.warning(LError("BOOKING_UNC_EMPTY_FILE"))
      return
    }

    // Chuẩn bị upload callback để parent gọi sau confirm
    const uploadCb = async () => {
      try {
        const filesBodies = Object.entries(filesByDocType)
          .map(([docTypeKey, files]) => {
            const filesBody = {
              // Nếu backend lưu moduleName dạng "Deposit_XXX" thì dùng dòng dưới:
              // moduleName: `Deposit_${docTypeKey}`,
              moduleName: `${docTypeKey}`,
              uniqueId: detailData?.uniqueId,
              descriptions: files
                .map((item) => item?.descriptions)
                .filter(Boolean),
            }

            return {
              filesBody,
              files: files?.filter((i) => !i.indestructible),
            }
          })
          .filter((item) => item.files?.length > 0)

        await Promise.all(
          filesBodies.map((fileByType) =>
            props.fileStore.uploadDocumentWithModuleName(
              fileByType.files.map((item) => item?.file),
              fileByType.filesBody
            )
          )
        )
      } catch (err: any) {
        // hiện thông báo lỗi
        notifyError(
          L("ERROR_UPLOAD"),
          err?.message || L("UPLOAD_FAILED_PLEASE_TRY_AGAIN")
        )
        // ném lỗi để parent biết và không update status
        throw err
      } finally {
        handleCancel()
      }
    }

    // Gọi onOk(uploadCb) để parent: confirm -> uploadCb -> update status -> close
    await onOk(uploadCb)
  }

  const onChangeType = (val) => {
    if (getTotalFilesCount() === 0) {
      setFilesByDocType(initFilesDone)
      setSelectedType(val)
      return
    }
    modalConfirm({
      title: (
        <div className="flex column center-items">
          {L("CHANGE_DEPOSIT_TYPE_CONFIRM_TITLE")}
        </div>
      ),
      content: L("CHANGE_DEPOSIT_TYPE_CONFIRM_CONTENT"),
      onOk: async () => {
        setFilesByDocType(initFilesDone)
        setSelectedType(val)
      },
      okText: L("BTN_CONFIRM"),
    })
  }
  return (
    <Modal
      title={
        <div className="flex column center-items mb-2">
          <div className=" text-large text-primary ">
            {L("UPLOAD_DEPOSIT_SLIP_MODAL_TITLE")}
          </div>
          <span className="text-muted">
            {" "}
            {L("UPLOAD_DEPOSIT_SLIP_MODAL_CONTENT")}
          </span>
        </div>
      }
      open={visible}
      width={isMobile ? undefined : "70%"}
      style={{ top: isMobile ? 8 : 20 }}
      onOk={handleSave}
      className="custom-modal"
      onCancel={handleCancel}
      okText={L("BTN_SEND")}
      cancelText={L("BTN_CANCEL")}
      destroyOnClose={true}
      footer={(_, { OkBtn, CancelBtn }) => (
        <div className="flex center-content gap-1">
          <CancelBtn />
          <OkBtn />
        </div>
      )}
    >
      <Card className="h-100">
        <div className="flex column h-100">
          <Radio.Group
            onChange={(e) => onChangeType(e.target.value)}
            value={selectedType}
            size="middle"
          >
            <Row
              gutter={8}
              justify="space-between"
              className="flex non-wrap mb-2"
            >
              {bookingDepositMaps.map((item) => (
                <Col flex={1} key={item.value}>
                  <Radio key={item.value} value={item.value}>
                    <span style={{ textWrap: "wrap" }}>{item.label} </span>
                  </Radio>
                </Col>
              ))}
            </Row>
          </Radio.Group>
          <Row gutter={[8, 8]} style={{ overflow: "auto" }} className="flex-1">
            {docBookingTypeMaps
              .filter((i) => i.modules.includes(selectedType))
              .map((docType, index) => (
                <>
                  <Col sm={{ span: 24 }} key={"t" + docType.value}>
                    <div className="flex column">
                      <span className="text-semi-bold">
                        {index + 1}. {L(docType.label)}{" "}
                        {docType.required && (
                          <span className="text-danger">*</span>
                        )}
                      </span>
                      <div
                        className="text-mute"
                        style={{ whiteSpace: "pre-line" }}
                      >
                        {L(docType.sub)}
                      </div>
                    </div>
                  </Col>
                  <Col
                    sm={{ span: 24 }}
                    className="mt-2"
                    key={"d" + docType.value}
                  >
                    <ControlledUploadDocument
                      docType={docType.value}
                      moduleName={docType.value}
                      visible={visible}
                      files={getFilesByDocType(docType.value)}
                      onFilesChange={(newFiles) => {
                        const key = docType.value.toString()
                        setFilesByDocType((prev) => ({
                          ...prev,
                          [key]: newFiles,
                        }))
                      }}
                    />
                  </Col>
                </>
              ))}
          </Row>
        </div>
      </Card>
    </Modal>
  )
}

export default UploadDocDepositModal

export const docBookingTypeMaps = [
  {
    modules: [
      //1
      BookingDepositTypeEnum.Individual_1Person,
      BookingDepositTypeEnum.Individual_2Person,
      BookingDepositTypeEnum.Foreigner,
      BookingDepositTypeEnum.Business_Domestic,
      BookingDepositTypeEnum.Business_Foreigner,
    ],
    required: true,
  },
  {
    modules: [
      //2
      BookingDepositTypeEnum.Individual_1Person,
      BookingDepositTypeEnum.Individual_2Person,
      BookingDepositTypeEnum.Foreigner,
      BookingDepositTypeEnum.Business_Domestic,
      BookingDepositTypeEnum.Business_Foreigner,
    ],
    required: true,
  },
  {
    modules: [
      //3
      BookingDepositTypeEnum.Individual_1Person,
      BookingDepositTypeEnum.Individual_2Person,
    ],
    required: true,
  },
  {
    modules: [
      //4
      BookingDepositTypeEnum.Individual_1Person,
      BookingDepositTypeEnum.Individual_2Person,
    ],
    required: true,
  },
  {
    modules: [
      //5
      BookingDepositTypeEnum.Individual_1Person,
      BookingDepositTypeEnum.Individual_2Person,
    ],
    required: false,
  },
  {
    modules: [
      //6
      BookingDepositTypeEnum.Individual_1Person,
      BookingDepositTypeEnum.Individual_2Person,
      BookingDepositTypeEnum.Business_Foreigner,
    ],
    required: false,
  },
  {
    //7
    modules: [BookingDepositTypeEnum.Individual_2Person],
    required: true,
  },
  {
    //8
    modules: [BookingDepositTypeEnum.Foreigner],
    required: true,
  },
  {
    //9
    modules: [BookingDepositTypeEnum.Foreigner],
    required: true,
  },
  {
    //10
    modules: [BookingDepositTypeEnum.Foreigner],
    required: true,
  },
  {
    //11
    modules: [BookingDepositTypeEnum.Business_Domestic],
    required: true,
  },
  {
    //12
    modules: [BookingDepositTypeEnum.Business_Domestic],
    required: true,
  },
  {
    //13
    modules: [BookingDepositTypeEnum.Business_Foreigner],
    required: true,
  },
  {
    //14
    modules: [BookingDepositTypeEnum.Business_Foreigner],
    required: true,
  },
  {
    //15
    modules: [BookingDepositTypeEnum.Business_Foreigner],
    required: true,
  },
  {
    //16
    modules: [BookingDepositTypeEnum.Business_Foreigner],
    required: true,
  },
  {
    //17
    modules: [
      BookingDepositTypeEnum.Foreigner,
      BookingDepositTypeEnum.Business_Foreigner,
    ],
    required: true,
  },
  //index tương ứng với index của enum DepositDocumentTypeEnum
].map((item, index) => ({
  ...item,
  label: depositDocTypeMaps[index].label,
  sub: depositDocTypeMaps[index].label + "_SUB",
  value: String(depositDocTypeMaps[index].value).toUpperCase(),
  accept: undefined,
}))
