import CustomDrawer from "@components/Drawer/CustomDrawer"
import withRouter from "@components/Layout/Router/withRouter"
import { isGranted, L } from "@lib/abpUtility"
import { Button, Card, Form, Modal, Tabs } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useRef, useState } from "react"
import BookingInfo from "./tabInfo"

import { CloseOutlined } from "@ant-design/icons"
import ReasonRejectModal from "@components/ApprovalFlow/components/reasonRejectModal"
import AuditLog from "@components/AuditLog"
import modalConfirm from "@components/Modal/ModalConfirm"
import { appPermissions } from "@lib/appconst"
import {
  AccountTypeEnum,
  BookingStatusEnum,
  DataChangeTypeEnum,
  SignalRNotificationEnum,
} from "@lib/enum"
import {
  notifySuccess,
  StatusTag,
  useIsMobile,
  useSignalREvent,
} from "@lib/helper"
import CreateContractBookingModule from "@scenes/contractManagement/contract/createContract/components/FormFieldBooking"
import AppDataStore from "@stores/appDataStore"
import BookingStore from "@stores/booking/bookingStore"
import ContractStore from "@stores/contract/contractStore"
import Stores from "@stores/storeIdentifier"
import { useWatch } from "antd/es/form/Form"
import dayjs from "dayjs"
import BookingPrint from "../printBooking/ModalBookingPrint"
import ChangeUnitModal from "./changeUnitModal"
import ReserveWarningModal from "./ReserveWarningModal"
import TabApprovalHistory from "./tabApprovalHistory"
import TabDocument from "./tabDocument"
import HistoryPrint from "./tabHistoryPrint"
import UpdateStatusFlow from "./updateUNC/updateStatusFlow"
import { QuoteData, useBookingDetail } from "./useBookingDetail"

const tabKeys = {
  bookingInfo: "BOOKING_TAB_BOOKING_INFO",
  bookingReservation: "BOOKING_TAB_BOOKING_RESERVATION",
  documents: "BOOKING_TAB_DOCUMENT",
  approveHistory: "BOOKING_TAB_APPROVE_HISTORY",
  auditLog: "BOOKING_TAB_AUDITLOG",
  tabHistoryPrint: "BOOKING_TAB_HISTORY_PRINT",
}

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  bookingStore: BookingStore
  appDataStore: AppDataStore
  contractStore: ContractStore
  unitId: any
  cartId: any
}

const BookingDetailModal = inject(
  Stores.BookingStore,
  Stores.AppDataStore,
  Stores.ContractStore
)(
  observer(({ visible, unitId, cartId, ...props }: Props) => {
    const [formRef] = Form.useForm()
    const [formRefContract] = Form.useForm()
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.bookingInfo)
    const [isEdit, setIsEdit] = useState(false)
    const [modalReasonVisible, setModalReasonVisible] = useState(false)
    const [modalChangeUnitVisible, setModalChangeUnitVisible] = useState(false)
    const [formErrorTrigger, setFormErrorTrigger] = useState(0)
    const [isDirty, setIsDirty] = useState<any>(false)
    const [isCreateContract, setIsCreateContract] = useState(false)
    const [showPrintLA, setShowPrintLA] = useState(false)
    const [reserveWarning, setReserveWarning] = useState<{
      visible: boolean
      message?: string
    }>({ visible: false })

    const formCartId = useWatch("cartId", formRef)
    const formUnitId = useWatch("unitId", formRef)
    const userInfo = JSON.parse(abp.utils.getCookieValue("userInfo"))
    const isMobile = useIsMobile()

    const visibleRef = useRef(visible)
    const isEditRef = useRef(isEdit)
    const idRef = useRef(props.id)
    const unitIdRef = useRef(unitId)
    const formUnitIdRef = useRef(formUnitId)
    const formCartIdRef = useRef(formCartId)
    // Lưu calcResult + paymentSchedules mới nhất từ BookingPolicy để dùng khi save
    const quoteDataRef = useRef<QuoteData>({ calcResult: null, paymentSchedules: [] })
    // Guard đồng bộ chống double-submit khi nhấn nút Save/Create quá nhanh
    const savingRef = useRef(false)
    // Chỉ hiển thị modal cảnh báo reserve 1 lần cho mỗi lần mở booking
    // (getDetail được gọi lại khi nhấn Edit / View full → tránh mở lại)
    const reserveWarnedIdRef = useRef<any>(null)
    const userEditedRef = useRef(false)
    const untickedInvalidIdsRef = useRef<string[]>([])

    const handleUntickBudgetPromotions = (invalidIds: string[]) => {
      if (!invalidIds || invalidIds.length === 0) return

      const stringInvalidIds = invalidIds.map((id) => String(id))
      untickedInvalidIdsRef.current = Array.from(
        new Set([...untickedInvalidIdsRef.current, ...stringInvalidIds])
      )

      const currentPromotions: any[] = formRef.getFieldValue("promotions") || []
      if (!currentPromotions.length) return

      const updatedPromotions = currentPromotions.filter((item: any) => {
        const itemId = String(
          item.id ?? item.promotionProgramId ?? item.budgetPromotionProgramId ?? item.PromotionProgramId ?? ""
        )
        return !stringInvalidIds.includes(itemId)
      })

      if (updatedPromotions.length !== currentPromotions.length) {
        userEditedRef.current = true
        setIsDirty(true)
        formRef.setFieldsValue({ promotions: updatedPromotions })
      }
    }

    useEffect(() => {
      const handleReserveWarningConfirm = (e: any) => {
        if (e.detail?.invalidIds) {
          handleUntickBudgetPromotions(e.detail.invalidIds)
        }
      }
      window.addEventListener("reserveWarningConfirm", handleReserveWarningConfirm)
      return () => {
        window.removeEventListener("reserveWarningConfirm", handleReserveWarningConfirm)
      }
    }, [formRef])

    useEffect(() => {
      visibleRef.current = visible
      idRef.current = props.id
      unitIdRef.current = unitId
      formUnitIdRef.current = formUnitId
      formCartIdRef.current = formCartId
      isEditRef.current = isEdit
    }, [visible, props.id, formUnitId, formCartId, unitId, isEdit])

    useEffect(() => {
      if (!isEdit) setIsDirty(false)
    }, [isEdit])

    useEffect(() => {
      if (isCreateContract) {
        props.appDataStore.getListContractType()
        props.appDataStore.getListPaymentProgress()
        props.contractStore.getListBookingForContract({})
      }
    }, [isCreateContract])

    const handleClose = () => {
      formRef.resetFields()
      props.onCancel()
      setTabActiveKey(tabKeys.bookingInfo)
    }

    // ── Hook: getDetail + handleSave ───────────────────────────────────────────
    const { getDetail, handleSave } = useBookingDetail({
      bookingId: props.id,
      cartId,
      unitId,
      bookingStore: props.bookingStore,
      formRef,
      quoteDataRef,
      savingRef,
      userInfo,
      tabKeyBookingInfo: tabKeys.bookingInfo,
      untickedInvalidIdsRef,
      userEditedRef,
      onOk: props.onOk,
      onCancel: props.onCancel,
      handleClose,
      setIsEdit,
      setTabActiveKey,
      setFormErrorTrigger,
      onReserveWarning: (message) => {
        // Đã hiển thị cho booking này rồi thì bỏ qua các lần getDetail sau
        if (reserveWarnedIdRef.current === props.id) return
        reserveWarnedIdRef.current = props.id
        setReserveWarning({ visible: true, message })
      },
    })

    useEffect(() => {
      if (visible) {
        setIsCreateContract(false)
        setFormErrorTrigger(0)
        reserveWarnedIdRef.current = null
        untickedInvalidIdsRef.current = []
        userEditedRef.current = false
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      } else {
        props.bookingStore.newBooking()
      }
    }, [visible])

    // Auto refresh detail khi đến thời gian willExpiredIn
    useEffect(() => {
      if (!visible || !props.bookingStore.detailData?.willExpiredIn || isAdminStaff) return

      const willExpiredTime = dayjs(props.bookingStore.detailData.willExpiredIn)
      const timeUntilExpired = willExpiredTime.diff(dayjs())
      if (timeUntilExpired <= 0) return

      const timer = setTimeout(() => {
        if (
          visible &&
          idRef.current &&
          [
            BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC,
            BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC,
            BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP,
          ].includes(props.bookingStore.detailData?.statusId)
        ) {
          modalConfirm({
            title: (
              <div className="flex column center-items">
                {L("BOOKING_NOTI_BOOKING_STATUS_HAS_BEEN_CHANGED")}
              </div>
            ),
            onOk: async () => getDetail(idRef.current),
            okText: L("BTN_RELOAD_DETAIL"),
          })
        }
      }, timeUntilExpired)

      return () => clearTimeout(timer)
    }, [
      visible,
      props.bookingStore.detailData?.willExpiredIn,
      props.bookingStore.detailData?.statusId,
      idRef.current,
    ])

    // ── SignalR events ─────────────────────────────────────────────────────────
    useSignalREvent(
      SignalRNotificationEnum.ReceiveUpdateCartProduct,
      "event.ReceiveUpdateCartProduct",
      (data) => {
        if (!visibleRef.current) return
        if (
          !idRef.current &&
          data?.type === DataChangeTypeEnum.Delete &&
          data?.cartId === formCartIdRef.current &&
          data?.unitIds?.includes(formUnitIdRef.current)
        ) {
          modalConfirm({
            title: (
              <div className="flex column center-items">
                {L("SIGNALR_NOTI_UNIT_HAS_BEEN_REMOVE_FROM_CART")}
              </div>
            ),
            onOk: async () => {
              if (formCartIdRef.current && unitIdRef.current) {
                handleClose()
              } else {
                formRef.setFieldsValue({ unitId: undefined, unit: undefined })
              }
            },
          })
        }
      }
    )

    useSignalREvent(
      SignalRNotificationEnum.ReceiveBookingExpired,
      "event.ReceiveBookingExpired",
      (data) => {
        if (!visibleRef.current) return
        if (idRef.current && data?.length > 0 && data?.includes(idRef.current)) {
          modalConfirm({
            title: (
              <div className="flex column center-items">
                {L("SIGNALR_NOTI_THIS_BOOKING_HAS_EXPIRED")}
              </div>
            ),
            onOk: async () => getDetail(idRef.current),
            okText: L("BTN_RELOAD_DETAIL"),
          })
        }
      }
    )

    useSignalREvent(
      SignalRNotificationEnum.ReceiveBookingApproved,
      "event.ReceiveBookingApproved",
      (dataApproval) => {
        if (!dataApproval?.bookingId || !visibleRef.current) return
        let title = L("SIGNALR_NOTI_")
        if (dataApproval?.bookingId === idRef.current) {
          title = L("SIGNALR_NOTI_THIS_BOOKING_HAS_APROVAL")
        } else if (dataApproval?.bookingsWillCancel?.includes(idRef.current)) {
          title = L("SIGNALR_NOTI_OHTHER_BOOKING_OF_UNIT_HAS_APROVAL")
        } else if (!idRef.current && dataApproval?.unitId === formUnitIdRef.current) {
          modalConfirm({
            title: (
              <div className="flex column center-items">
                {L("SIGNALR_NOTI_BOOKING_OF_UNIT_HAS_BEEN_APPROVAL")}
              </div>
            ),
            onOk: async () => {
              if (formCartIdRef.current && unitIdRef.current) {
                handleClose()
              } else {
                formRef.setFieldsValue({ unitId: undefined, unit: undefined })
              }
            },
          })
          return
        } else {
          return
        }
        notifySuccess(L("SIGNALR_NOTI_"), title)
      }
    )

    // ── Các hàm phụ ───────────────────────────────────────────────────────────
    const beforeUpdate = async (
      title = L("WARNING_NEED_UPDATE_ALL_REQUIRED_FIELD_OF_CUSTOMER_FOR_UPDATE_UNC")
    ) => {
      await getDetail(props.id, true)
      await formRef
        .validateFields()
        .then(async (formValues) => {
          if (formValues?.customers < 1) return Promise.reject()
          return true
        })
        .catch(() => {
          modalConfirm({
            title: <div className="flex column center-items">{title}</div>,
            content: L(""),
            onClose: () => {
              setIsEdit(true)
              setTabActiveKey(tabKeys.bookingInfo)
            },
          })
          return Promise.reject()
        })
    }

    const onChangeUnit = async () => {
      modalConfirm({
        title: (
          <div className="">
            {L(
              "THE_CURRENT_BOOKING_HAS_BEEN_CANCELLED_BECAUSE_THE_PRODUCT_HAS_BEEN_BOOKED_BY_ANOTHER_BOOKING"
            )}
          </div>
        ),
        content: L("ARE_YOU_WANT_TO_CHANGE_PRODUCT_FOR_THIS_BOOKING"),
        onOk: async () => updateUnitForBooking(false),
        customBtns: (
          <Button
            type="primary"
            onClick={() => {
              setModalChangeUnitVisible(true)
              Modal.destroyAll()
            }}
          >
            {L("BTN_CHANGE_UNIT")}
          </Button>
        ),
        okText: L("BTN_REMOVE_FROM_PROCESSING_LIST"),
      })
    }

    // const onReserve = async () => {
    //   modalConfirm({
    //     title: (L("CONFIRM_RESERVE_BOOKING")),
    //     content: L("ARE_YOU_WANT_TO_RESERVE_FOR_THIS_BOOKING"),
    //     onOk: async () => reserveBooking(),

    //     okText: L("BTN_CONFIRM"),
    //   })
    // }

    // const reserveBooking = async () => {
    //   await props.bookingStore.manualReservePromotionForBooking(props.id)
    //   // await props.onOk()
    //   getDetail(props.id, false)
    //   // handleClose()
    // }


    const updateUnitForBooking = async (unitId?) => {
      await props.bookingStore.updateUnitForBooking({
        bookingId: props.id,
        unitId: unitId ?? 0,
        willDeleteFromProcessList: unitId ? false : true,
      })
      await props.onOk()
      handleClose()
    }

    const handleCreateContract = async () => {
      await formRefContract.validateFields()
      const values = formRefContract?.getFieldsValue()
      await props.contractStore.createContract({ ...values, isDraft: true })
      setIsCreateContract(false)
    }

    const togglePrintLA = (isOpen) => setShowPrintLA(isOpen)

    // ── Derived ────────────────────────────────────────────────────────────────
    const {
      bookingStore: { isLoading, detailData, auditLogData },
      appDataStore: { listBookingStatus },
    } = props

    const bookingStatus = listBookingStatus.find((item) => item.id === detailData?.statusId)
    const isAdminStaff = userInfo?.ouCode === AccountTypeEnum.STAFF
    const isCreateInFloorMap = cartId && unitId

    const canChangeUnit =
      detailData?.isAutomationCancel &&
        !detailData?.isDeletedFromProcessList &&
        isGranted(appPermissions.booking.changeUnit)
        ? true
        : false

    useEffect(() => {
      if (visible && canChangeUnit) onChangeUnit()
    }, [canChangeUnit])

    let canEdit = !!props.id
    if (isAdminStaff) {
      canEdit =
        !!props.id &&
        ([
          BookingStatusEnum.UPDATED_DEPOSITED_UNC,
          BookingStatusEnum.UPDATED_PURCHASE_UNC,
          BookingStatusEnum.UPDATED_DEPOSIT_SLIP,
          BookingStatusEnum.PENDING,
          BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC,
          BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC,
          BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP,
        ].includes(detailData?.statusId) ||
          (detailData?.statusId === BookingStatusEnum.APPROVED_DEPOSIT_SLIP &&
            isGranted(appPermissions.booking.powerUser)))
    } else {
      canEdit =
        !!props.id &&
        [
          BookingStatusEnum.PENDING,
          BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC,
          BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC,
          BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP,
        ].includes(detailData?.statusId)
    }

    // ── Render ─────────────────────────────────────────────────────────────────
    return (
      <CustomDrawer
        title={
          detailData?.id ? (
            <div className="flex column">
              <div
                style={{
                  display: "flex",
                  flexDirection: window.innerWidth <= 640 ? "column" : "row",
                  gap: "8px",
                }}
              >
                <span className="text-truncate" style={{ maxWidth: 400 }}>
                  {L("BOOKING_DETAIL_UNIT_CODE")} {detailData?.unit?.unitName} -{" "}
                  {L("BOOKING_DETAIL_ID")} {detailData?.id}{" "}
                </span>{" "}
                <StatusTag
                  value={bookingStatus?.name}
                  color={bookingStatus?.color}
                  backgroundColor={bookingStatus?.backgroundColor}
                />
              </div>
              {detailData?.requestDetail?.hasRejectReason && (
                <Button
                  onClick={() => setModalReasonVisible(true)}
                  style={{ padding: 0 }}
                  type="link"
                >
                  {L("BOOKING_RESON_REJECT")}
                </Button>
              )}
            </div>
          ) : (
            L("DETAIL_HEADER_BOOKING")
          )
        }
        visible={visible}
        onCreate={props.id ? undefined : () => handleSave()}
        onClose={handleClose}
        onEdit={
          canEdit
            ? () => {
              getDetail(props.id, true)
              setIsEdit(true)
            }
            : undefined
        }
        onSave={() => handleSave(props.id)}
        isEdit={isEdit}
        isLoading={isLoading}
        extraAction={
          props.id &&
          !isEdit && (
            <>
              <UpdateStatusFlow
                bookingDetail={detailData}
                isDirty={isDirty}
                saveInfo={() => handleSave(props.id)}
                onConfirmRequest={() => {
                  getDetail(props.id, true)
                  props.onOk()
                }}
                beforeUpdate={beforeUpdate}
              />
              {canChangeUnit && (
                <Button onClick={onChangeUnit} type="primary" size="middle">
                  {L("BOOKING_BTN_CHANGE_UNIT")}
                </Button>
              )}
              {/* {[
                BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP,
                BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC,
                BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC,
              ].includes(detailData?.statusId) && !detailData.isReserve && isGranted(appPermissions.booking.manualReserve) && (
                  <Button onClick={onReserve} type="primary" size="middle">
                    {L("BOOKING_BTN_RESERVE")}
                  </Button>
                )} */}
              {isGranted(appPermissions.booking.viewFull) && (
                <Button
                  onClick={() => getDetail(props.id, true)}
                  type="primary"
                  size="middle"
                >
                  {L("BOOKING_VIEW_FULL_DATA_CUSTOMER")}
                </Button>
              )}
              {isGranted(appPermissions.booking.printLA) && !isMobile && (
                <Button onClick={() => togglePrintLA(true)} type="primary" size="middle">
                  {L("BOOKING_PRINT_LA")}
                </Button>
              )}
            </>
          )
        }
        updatePermission={isGranted(appPermissions.booking.update)}
      >
        <Tabs activeKey={tabActiveKey} onTabClick={setTabActiveKey} className="h-100">
          <Tabs.TabPane tab={L(tabKeys.bookingInfo)} key={tabKeys.bookingInfo}>
            <BookingInfo
              id={props.id}
              onClose={handleClose}
              visible={visible}
              isEdit={isEdit}
              isCreateInFloorMap={isCreateInFloorMap}
              detailData={detailData}
              formRef={formRef}
              formErrorTrigger={formErrorTrigger}
              userEditedRef={userEditedRef}
              sendIsDirty={(val) => {
                if (val && isEdit) setIsDirty(true)
                else setIsDirty(false)
              }}
              onQuoteDataChange={(data) => {
                quoteDataRef.current = data
              }}
            />
          </Tabs.TabPane>

          {props.id && (
            <>
              {/* <Tabs.TabPane
                tab={L(tabKeys.bookingReservation)}
                key={tabKeys.bookingReservation}
              >
                <TabBookingReservation bookingId={props.id} />
              </Tabs.TabPane> */}

              <Tabs.TabPane tab={L(tabKeys.documents)} key={tabKeys.documents}>
                <TabDocument
                  tabSelected={tabActiveKey}
                  tabKey={tabKeys.documents}
                  parentId={detailData.uniqueId}
                  statusBooking={detailData?.statusId}
                />
              </Tabs.TabPane>

              <Tabs.TabPane tab={L(tabKeys.approveHistory)} key={tabKeys.approveHistory}>
                <TabApprovalHistory
                  id={props.id}
                  listBookingStatus={listBookingStatus}
                  tabSelected={tabActiveKey}
                  tabKey={tabKeys.approveHistory}
                />
              </Tabs.TabPane>

              <Tabs.TabPane tab={L(tabKeys.auditLog)} key={tabKeys.auditLog}>
                <Card>
                  <AuditLog dataTable={auditLogData} />
                </Card>
              </Tabs.TabPane>

              {isGranted(appPermissions.booking.printLA) && (
                <Tabs.TabPane tab={L(tabKeys.tabHistoryPrint)} key={tabKeys.tabHistoryPrint}>
                  <Card>
                    <HistoryPrint
                      tabKey={tabKeys.tabHistoryPrint}
                      tabActiveKey={tabActiveKey}
                      bookingId={props.id}
                    />
                  </Card>
                </Tabs.TabPane>
              )}
            </>
          )}
        </Tabs>

        {/* Modal tạo hợp đồng */}
        <Modal
          closable={false}
          width="90%"
          style={{ top: 20 }}
          footer={
            <div style={{ paddingRight: "15px", paddingBottom: "15px" }}>
              <Button
                className="bg-close text-white"
                onClick={() => {
                  formRefContract.resetFields()
                  setIsCreateContract(false)
                }}
              >
                {L("BTN_CLOSE")}
              </Button>
              <Button
                type="primary"
                className="ml-1"
                onClick={handleCreateContract}
              >
                {L("BTN_SAVE")}
              </Button>
            </div>
          }
          wrapClassName="custom-modal"
          open={isCreateContract}
          onCancel={() => {
            formRefContract.resetFields()
            setIsCreateContract(false)
          }}
        >
          <div
            style={{
              borderTopLeftRadius: "8px",
              borderTopRightRadius: "8px",
              paddingTop: "8px",
              paddingBottom: "8px",
            }}
            className="px-2 flex justify-content-between bg-primary"
          >
            <span className="text-white">{L("BOOKING_DETAIL_CREATE_CONTRACT")}</span>
            <CloseOutlined
              className="text-white cursor-pointer"
              onClick={() => {
                formRefContract.resetFields()
                setIsCreateContract(false)
              }}
            />
          </div>
          <Form form={formRefContract} layout="vertical">
            <CreateContractBookingModule
              isFromModuleBooking={true}
              bookingInfo={props.bookingStore.detailData}
              formRef={formRefContract}
              listBookingFromContract={props.contractStore.listBookingForContract}
            />
          </Form>
        </Modal>

        <ReasonRejectModal
          requestId={detailData?.requestDetail?.requestId}
          visible={modalReasonVisible}
          onCancel={() => setModalReasonVisible(false)}
        />

        <ChangeUnitModal
          oldData={detailData}
          visible={modalChangeUnitVisible}
          onCancel={() => setModalChangeUnitVisible(false)}
          onOk={(unitId) => updateUnitForBooking(unitId)}
        />

        <BookingPrint
          visible={showPrintLA}
          bookingId={props.id}
          projectId={detailData?.unit?.projectId}
          onCancel={() => setShowPrintLA(false)}
        />

        <ReserveWarningModal
          visible={reserveWarning.visible}
          message={reserveWarning.message}
          onClose={() => setReserveWarning({ visible: false })}
          onOk={(invalidIds) => handleUntickBudgetPromotions(invalidIds)}
        />
      </CustomDrawer>
    )
  })
)

export default withRouter(BookingDetailModal)
