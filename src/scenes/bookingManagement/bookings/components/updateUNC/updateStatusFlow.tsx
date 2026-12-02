import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, LNotification } from "@lib/abpUtility"
import {
  AccountTypeEnum,
  BookingStatusEnum,
  RequestStatusEnum,
} from "@lib/enum"
import { StatusTag, confirmPlusPoint } from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import BookingStore from "@stores/booking/bookingStore"
import FileStore from "@stores/common/fileStore"
import Stores from "@stores/storeIdentifier"
import { Button } from "antd"
import { inject, observer } from "mobx-react"
import { useState } from "react"
import ApprovalBookingModal from "./approvalBookingModal"
import CancelRequestModal from "./cancelRequestModal"
import ReasonReSubmitUNCModal from "./reasonReSubmitUNCModal"
import UpdateUNCModal from "./updateUNCModal"
import UploadDocDepositModal from "./uploadDocDepositModal"
interface Props {
  bookingDetail: any
  fileStore: FileStore
  appDataStore: AppDataStore
  isDirty: boolean
  onConfirmRequest: (closedRequest) => void
  bookingStore: BookingStore
  beforeUpdate?: (title?) => void
  saveInfo?: () => void
}

const UpdateStatusFlow = inject(
  Stores.BookingStore,
  Stores.AppDataStore,
  Stores.FileStore
)(
  observer(
    ({
      bookingStore,
      bookingDetail,
      beforeUpdate,
      saveInfo,
      isDirty = false,
      ...props
    }: Props) => {
      const [modalDepositVisible, setModalDepositVisible] = useState(false)
      const [modalUNCVisible, setModalUNCVisible] = useState(false)
      const [modalReSubmitUNCVisible, setModalReSubmitUNCVisible] =
        useState(false)
      const [modalCancelRequestVisible, setModalCancelRequestVisible] =
        useState(false)
      const [modalApprovalVisible, setModalApprovalVisible] = useState(false)
      const [approvalStatus, setApprovalStatus] = useState<any>(undefined)
      const {
        appDataStore: { listBookingStatus },
      } = props

      const onSave = async (
        status,
        closedRequest?,
        afterUpdateCb?, // cb chạy sau khi update status xong (ví dụ: đóng modal)
        values?,
        notConfirm = false,
        beforeUpdateCb? // cb chạy trước khi update status (ví dụ: upload files)
      ) => {
        const thisStatus = listBookingStatus.find((item) => item.id === status)

        const doUpdate = async () => {
          await bookingStore.updateBookingStatus({
            id: bookingDetail?.id,
            statusId: status,
            ...values,
          })

          props.onConfirmRequest && props.onConfirmRequest(!!closedRequest)
          if (afterUpdateCb) await afterUpdateCb()
        }

        const doFlow = async () => {
          if (beforeUpdateCb) await beforeUpdateCb() // <-- upload trước
          await doUpdate() // <-- rồi mới update status
        }

        if (notConfirm) {
          await doFlow()
          return
        }

        modalConfirm({
          title: <div className="flex column center-items"></div>,
          content: (
            <>
              {LNotification("UPDATE_STATUS_BOOKING")}{" "}
              <StatusTag
                value={thisStatus?.name}
                color={thisStatus?.color}
                backgroundColor={thisStatus?.backgroundColor}
              />
            </>
          ),
          onOk: async () => {
            await doFlow()
          },
        })
      }

      const onApproval = async (status, isCheckRequired = true) => {
        setApprovalStatus(status)
        if (
          beforeUpdate &&
          RequestStatusEnum.REJECTED !== status &&
          isCheckRequired
        ) {
          Promise.resolve(
            beforeUpdate(
              L(
                "WARNING_NEED_UPDATE_ALL_REQUIRED_FIELD_OF_CUSTOMER_FOR_APPROVAL_BOOKING"
              )
            )
          )
            .then(() => setModalApprovalVisible(true))
            .catch((error) => {
              console.error("Error in callback:", error)
            })
        } else {
          setModalApprovalVisible(true)
        }
      }

      const getNextStatusChanges = (
        currentStatus: BookingStatusEnum
      ): BookingStatusEnum => {
        switch (currentStatus) {
          case BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC:
            return BookingStatusEnum.UPDATED_PURCHASE_UNC

          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC:
            return BookingStatusEnum.UPDATED_DEPOSITED_UNC

          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP:
            return BookingStatusEnum.UPDATED_DEPOSIT_SLIP
          default:
            return BookingStatusEnum.PENDING
        }
      }

      const getPrevStatusChanges = (
        currentStatus: BookingStatusEnum
      ): BookingStatusEnum => {
        switch (currentStatus) {
          case BookingStatusEnum.UPDATED_PURCHASE_UNC:
            return BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC

          case BookingStatusEnum.UPDATED_DEPOSITED_UNC:
            return BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC

          case BookingStatusEnum.UPDATED_DEPOSIT_SLIP:
            return BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP
          default:
            return BookingStatusEnum.PENDING
        }
      }

      const userInfo = JSON.parse(abp.utils.getCookieValue("userInfo"))
      const isAdminStaff = userInfo?.ouCode === AccountTypeEnum.STAFF
      const isAgencyStaff = userInfo?.ouCode === AccountTypeEnum.AGENCY

      const isInAgency =
        userInfo?.agencyMasterIds?.findIndex(
          (i) => i === bookingDetail?.agencyMasterId
        ) > -1
      const callback = (isDeposit) => {
        if (isDirty) {
          modalConfirm({
            title: <div className="flex column center-items"></div>,
            content: <>{LNotification("UPDATE_STATUS_BOOKING_IS_DIRTY")}</>,
            okText: L("BOOKING_BTN_SAVE"),
            onOk: async () => {
              if (saveInfo) {
                console.log("saveInfo")
                await saveInfo()
              }
              if (beforeUpdate) {
                Promise.resolve(beforeUpdate()).then(() =>
                  isDeposit
                    ? setModalDepositVisible(true)
                    : setModalUNCVisible(true)
                )
              } else {
                isDeposit
                  ? setModalDepositVisible(true)
                  : setModalUNCVisible(true)
              }
            },
            onClose: () => {
              return
            },
          })
          return
        }
        if (beforeUpdate) {
          Promise.resolve(beforeUpdate())
            .then(() =>
              isDeposit
                ? setModalDepositVisible(true)
                : setModalUNCVisible(true)
            )
            .catch((error) => {
              console.error("Error in callback:", error)
            })
        } else {
          setModalUNCVisible(true)
        }
      }
      return (
        <>
          {/* ACTION BY AGENCY STAFF */}
          {isAgencyStaff && (
            <>
              {![
                BookingStatusEnum.APPROVED_DEPOSIT_SLIP,
                BookingStatusEnum.CANCEL_REQUEST,
                BookingStatusEnum.CANCELLED,
                BookingStatusEnum.EXPIRED,
              ].includes(bookingDetail?.statusId) &&
                isInAgency && (
                  <Button
                    onClick={() => setModalCancelRequestVisible(true)}
                    type="primary"
                  >
                    {L("BTN_CANCEL_BOOKING")}
                  </Button>
                )}
              {[
                BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC,
                BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC,
                BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP,
              ].includes(bookingDetail?.statusId) && bookingDetail.isReserve && (
                  // thêm điều kiện bookingDetail.isReserve (đã reserve thì mới cho cập nhật UNC)
                  <Button
                    onClick={async () => {
                      callback(
                        bookingDetail?.statusId ===
                          BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP
                          ? true
                          : false
                      )
                    }}
                    className="button-purple"
                  >
                    {L(
                      bookingDetail?.statusId ===
                        BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP
                        ? "BOOKING_BTN_UPDATE_DEPOSIT_SLIP"
                        : "BOOKING_BTN_UPDATE_UNC"
                    )}
                  </Button>
                )}
            </>
          )}
          {/* ACTION BY ADMIN STAFF */}
          {isAdminStaff && (
            <>
              {[
                BookingStatusEnum.UPDATED_DEPOSITED_UNC,
                BookingStatusEnum.UPDATED_PURCHASE_UNC,
                BookingStatusEnum.UPDATED_DEPOSIT_SLIP,
              ].includes(bookingDetail?.statusId) && (
                  <>
                    <Button
                      onClick={() => onApproval(RequestStatusEnum.REJECTED)}
                      className="button-reject"
                    >
                      {L("BOOKING_BTN_REJECT")}
                    </Button>
                    <Button
                      onClick={() => onApproval(RequestStatusEnum.APPROVED)}
                      className="button-approve"
                    >
                      {L("BOOKING_BTN_APPROVE")}
                    </Button>

                    {bookingDetail?.statusId ===
                      BookingStatusEnum.UPDATED_PURCHASE_UNC && (
                        <Button
                          onClick={() => setModalReSubmitUNCVisible(true)}
                          className="button-purple"
                        >
                          {L("BOOKING_BTN_WAITING_FOR_UPDATE_PURCHASE_UNC")}
                        </Button>
                      )}

                    {bookingDetail?.statusId ===
                      BookingStatusEnum.UPDATED_DEPOSITED_UNC && (
                        <Button
                          onClick={() => setModalReSubmitUNCVisible(true)}
                          className="button-purple"
                        >
                          {L("BOOKING_BTN_WAITING_FOR_UPDATE_DEPOSITED_UNC")}
                        </Button>
                      )}

                    {bookingDetail?.statusId ===
                      BookingStatusEnum.UPDATED_DEPOSIT_SLIP && (
                        <Button
                          onClick={() => setModalReSubmitUNCVisible(true)}
                          className="button-purple"
                        >
                          {L("BOOKING_BTN_WAITING_FOR_UPDATE_DEPOSIT_SLIP")}
                        </Button>
                      )}
                  </>
                )}
              {bookingDetail?.statusId === BookingStatusEnum.CANCEL_REQUEST && (
                <>
                  <Button
                    onClick={() =>
                      onApproval(RequestStatusEnum.REJECTED, false)
                    }
                    className="button-reject"
                  >
                    {L("BOOKING_BTN_REJECT_CANCEL_REQUEST")}
                  </Button>
                  <Button
                    onClick={() =>
                      onApproval(RequestStatusEnum.APPROVED, false)
                    }
                    className="button-approve"
                  >
                    {L("BOOKING_BTN_APPROVE_CANCEL_REQUEST")}
                  </Button>
                </>
              )}
              {[BookingStatusEnum.DELAYED_UPDATED_DEPOSIT_SLIP].includes(
                bookingDetail?.statusId
              ) && (
                  <Button
                    onClick={() =>
                      onSave(
                        BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP,
                        true
                      )
                    }
                    className="button-pink"
                  >
                    {L("BOOKING_BTN_EXTEND_TIME_BOOKING")}
                  </Button>
                )}
              {[
                BookingStatusEnum.UPDATED_DEPOSITED_UNC,
                BookingStatusEnum.UPDATED_PURCHASE_UNC,
                BookingStatusEnum.UPDATED_DEPOSIT_SLIP,
                BookingStatusEnum.PENDING,
                BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC,
                BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC,
                BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP,
                BookingStatusEnum.APPROVED_DEPOSIT_SLIP,
                BookingStatusEnum.DELAYED_UPDATED_DEPOSIT_SLIP,
              ].includes(bookingDetail?.statusId) && (
                  <Button
                    onClick={() => onSave(BookingStatusEnum.CANCELLED, true)}
                    type="primary"
                  >
                    {L("BTN_CANCEL_BOOKING")}
                  </Button>
                )}
            </>
          )}

          <UpdateUNCModal
            fileStore={props.fileStore}
            detailData={bookingDetail}
            visible={modalUNCVisible}
            onCancel={() => setModalUNCVisible(false)}
            onOk={async (cb) => {
              await onSave(
                // bookingDetail?.statusId ===
                //   BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC
                //   ? BookingStatusEnum.UPDATED_PURCHASE_UNC
                //   : BookingStatusEnum.UPDATED_DEPOSITED_UNC
                getNextStatusChanges(bookingDetail?.statusId),
                undefined,
                cb
              )
            }}
          />

          <ReasonReSubmitUNCModal
            fileStore={props.fileStore}
            detailData={bookingDetail}
            visible={modalReSubmitUNCVisible}
            onCancel={() => setModalReSubmitUNCVisible(false)}
            beforeOk={async () => {
              // Do something before OK
              await confirmPlusPoint(bookingDetail?.staffId)
            }}
            onOk={async (cb, values) => {
              await onSave(
                // bookingDetail?.statusId ===
                // BookingStatusEnum.UPDATED_PURCHASE_UNC
                // ? BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC
                // : BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC
                getPrevStatusChanges(bookingDetail?.statusId),
                undefined,
                cb,
                values,
                true
              )
            }}
          />
          <UploadDocDepositModal
            fileStore={props.fileStore}
            detailData={bookingDetail}
            visible={modalDepositVisible}
            onCancel={() => setModalDepositVisible(false)}
            onOk={async (uploadCb) => {
              await onSave(
                getNextStatusChanges(bookingDetail?.statusId),
                undefined,
                async () => setModalDepositVisible(false), // đóng modal sau khi update status xong
                undefined,
                false,
                uploadCb // <-- upload chạy sau confirm và trước update
              )
            }}
          />
          <ApprovalBookingModal
            id={bookingDetail?.requestDetail?.requestId}
            status={approvalStatus}
            visible={modalApprovalVisible}
            isCancelRequest={
              bookingDetail?.statusId === BookingStatusEnum.CANCEL_REQUEST
            }
            onCancel={() => setModalApprovalVisible(false)}
            onOk={async () => {
              props.onConfirmRequest && props.onConfirmRequest(false)
              // if (
              //   bookingDetail?.statusId === BookingStatusEnum.CANCEL_REQUEST ||
              //   approvalStatus === RequestStatusEnum.REJECTED
              // ) {
              //   // Do something before OK
              //   await blockUserService.increaseErrorCount(
              //     bookingDetail?.staffId
              //   )
              // }
            }}
          />
          <CancelRequestModal
            detailData={bookingDetail}
            visible={modalCancelRequestVisible}
            onCancel={() => setModalCancelRequestVisible(false)}
            onOk={async () => {
              props.onConfirmRequest && props.onConfirmRequest(false)
            }}
          />
        </>
      )
    }
  )
)

export default withRouter(UpdateStatusFlow)
