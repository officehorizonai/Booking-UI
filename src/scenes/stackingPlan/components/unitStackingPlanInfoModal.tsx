import React, { useEffect, useRef, useState } from "react"
import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Button, Col, Modal, Row, Table } from "antd"
import {
  formatNumber,
  formatNumberFloat,
  renderDate,
  StatusTag,
  useIsMobile,
  useSignalREvent,
} from "@lib/helper"
import BookingStore from "@stores/booking/bookingStore"
import DataTable from "@components/DataTable"
import AppConsts, { stackingPlanDetailMessageKeys } from "@lib/appconst"
import AppDataStore from "@stores/appDataStore"
import {
  AccountTypeEnum,
  BookingStatusEnum,
  DataChangeTypeEnum,
  SignalRNotificationEnum,
  stackingPlanByEnum,
} from "@lib/enum"
import modalConfirm from "@components/Modal/ModalConfirm"
import Countdown from "@components/TimeRemaining/CountdownCart"
import dayjs from "dayjs"

const { align } = AppConsts

type Props = {
  bookingStore: BookingStore
  appDataStore: AppDataStore
  visible: boolean
  onCancel: any
  onOk: any
  unitId: any
  type: stackingPlanByEnum
  cartId: any
  gotoDetailBooking: (bookingId: any) => void
}

const UnitStackingPlanInfoModal = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer(
    ({
      visible,
      unitId,
      cartId,
      bookingStore,
      gotoDetailBooking,
      ...props
    }: Props) => {
      const [data, setData] = useState<any>(undefined)
      const visibleRef = useRef(visible)
      const unitIdRef = useRef(unitId)
      const cartIdRef = useRef(cartId)
      useEffect(() => {
        visibleRef.current = visible
        unitIdRef.current = unitId
        cartIdRef.current = cartId
      }, [visible, cartId, unitId])
      const isMobile = useIsMobile()

      useEffect(() => {
        if (visible) {
          getData()
        }
      }, [visible])

      const getData = async () => {
        const res = await bookingStore.getUnitDetail({
          id: unitIdRef.current,
          cartId: cartIdRef.current,
        })

        setData(res)
      }
      const now = dayjs()
      // event khi unit được booking hoặc có booking bị handle cancel
      useSignalREvent(
        SignalRNotificationEnum.ReceiveBookingUnitUpdate,
        "event.receiveBookingUnitUpdate",
        (updatedUnit) => {
          if (!visibleRef.current) return
          if (unitIdRef.current === updatedUnit.id) {
            getData()
          }
        }
      )

      // event khi unit trong cart bị thay đổi
      useSignalREvent(
        SignalRNotificationEnum.ReceiveUpdateCartProduct,
        "event.ReceiveUpdateCartProduct",
        (data) => {
          if (!visibleRef.current) return
          // nếu loaị là xóa, mảng unit thay đổi có unit đang mở, thì popup và set isAvailableForBooking= false
          if (
            data?.type === DataChangeTypeEnum.Delete &&
            data?.cartId === cartIdRef.current &&
            data?.unitIds?.includes(unitIdRef.current)
          ) {
            modalConfirm({
              title: (
                <div className="flex column center-items">
                  {L("SIGNALR_NOTI_UNIT_HAS_BEEN_REMOVE_FROM_CART")}
                </div>
              ),
              onOk: async () => {
                setData((prevData) =>
                  prevData
                    ? { ...prevData, isAvailableForBooking: false }
                    : { isAvailableForBooking: false }
                )
              },
              cancelButtonProps: { style: { display: "none" } },
            })
          }
        }
      )
      // event khi booking bị hết hạn
      useSignalREvent(
        SignalRNotificationEnum.ReceiveBookingExpired,
        "event.ReceiveBookingExpired",
        (bookingIds) => {
          setData((prevData) => {
            if (bookingIds?.length > 0 && prevData) {
              const updatedBookings = prevData.bookings?.map((booking) =>
                bookingIds.includes(booking.id)
                  ? {
                      ...booking,
                      statusId: BookingStatusEnum.EXPIRED,
                      order: undefined,
                    }
                  : booking
              )
              return { ...prevData, bookings: updatedBookings }
            }
            return prevData
          })
        }
      )

      // event khi booking được approval
      useSignalREvent(
        SignalRNotificationEnum.ReceiveBookingApproved,
        "event.ReceiveBookingApproved",
        (dataApproval) => {
          if (!dataApproval?.unit?.id) return
          setData((prevData) => {
            if (!prevData) return prevData

            const updatedBookings = prevData?.bookings?.map((booking) => {
              if (dataApproval?.bookingsWillCancel?.includes(booking.id)) {
                return {
                  ...booking,
                  statusId: BookingStatusEnum.CANCELLED,
                  order: undefined,
                }
              }
              if (booking.id === dataApproval.bookingId) {
                return {
                  ...booking,
                  statusId: BookingStatusEnum.APPROVED_DEPOSIT_SLIP,
                  order: 1,
                }
              }
              return booking
            })

            return {
              ...prevData,
              isAvailableForBooking:
                dataApproval?.unit?.allowedBooking > 0 ? true : false,
              bookings: updatedBookings,
            }
          })
        }
      )

      const handleSave = async () => {
        await props.onOk()
        props.onCancel()
      }

      const handleClose = () => {
        props.onCancel()
      }
      const {
        appDataStore: { listBookingStatus, unitStatus },
      } = props
      const columns = [
        {
          title: L("UNIT_CREATE_BOOKING_INFO"),
          dataIndex: "info",
          key: "info",
          render: (_, record) => (
            <div
              className="flex column"
              onClick={() => {
                gotoDetailBooking(record?.id)
                props.onCancel()
              }}
            >
              <a>ID: {record?.id}</a>
              <div>{renderDate(record?.bookingDate)}</div>
              <div>{renderDate(record?.expiredDate)}</div>
            </div>
          ),
        },
        {
          title: L("UNIT_CREATE_BOOKING_UNIT_BOOKING"),
          dataIndex: "staff",
          key: "staff",
          render: (_, record) => (
            <div className="flex column">
              <div className="text-semi-bold">{record?.agencyMaster?.name}</div>
              <div>{record?.staff?.displayName}</div>
            </div>
          ),
        },

        {
          title: L("UNIT_CREATE_BOOKING_STATUS"),
          dataIndex: "statusId",
          key: "statusId",
          align: align.center,
          render: (_, record) => {
            const thisStatus = listBookingStatus.find(
              (item) => item.id === record?.statusId
            )

            return (
              <StatusTag
                value={thisStatus?.name}
                color={thisStatus?.color}
                backgroundColor={thisStatus?.backgroundColor}
              />
            )
          },
        },
        {
          title: L("UNIT_CREATE_BOOKING_PRIORITY"),
          dataIndex: "order",
          align: align.center,
          key: "order",
          width: 80,
          render: (order) => <>{!!order && formatNumber(order)}</>,
        },
      ]
      const thisUnitStatus = unitStatus?.find(
        (item) => item?.id === data?.unit?.statusId
      )

      const userInfo = JSON.parse(abp.utils.getCookieValue("userInfo"))
      const isAdminStaff = userInfo?.ouCode === AccountTypeEnum.STAFF
      return (
        <Modal
          open={visible}
          width={isMobile ? undefined : "60%"}
          confirmLoading={false}
          style={{ top: isMobile ? 20 : 80 }}
          destroyOnClose
          closeIcon={null}
          title={
            <div className="flex space-between">
              <span className="text-semi-bold text-primary">
                {L("UNIT_CREATE_BOOKING_DETAIL")}
              </span>
              <StatusTag
                value={thisUnitStatus?.name}
                color={thisUnitStatus?.color}
                backgroundColor={thisUnitStatus?.backgroundColor}
              />
            </div>
          }
          cancelText={L("BTN_CANCEL")}
          okText={L("BTN_CREATE_BOOKING")}
          onCancel={handleClose}
          onOk={handleSave}
          footer={(_, { OkBtn, CancelBtn }) => (
            <div className="flex flex-column align-items-center">
              <div>
                <CancelBtn />
                {props.type === stackingPlanByEnum.Cart &&
                data?.isAvailableForBooking ? (
                  <Button
                    size="middle"
                    type="primary"
                    onClick={handleSave}
                    className="ml-1"
                  >
                    {L("BTN_CREATE_BOOKING")}
                  </Button>
                ) : (
                  <Button
                    size="middle"
                    style={{
                      backgroundColor: "#6F849F",
                      color: "#FFFFFF",
                    }}
                    className="ml-1"
                  >
                    {L("BTN_CREATE_BOOKING")}
                  </Button>
                )}
              </div>
              {props.type === stackingPlanByEnum.Cart && data?.message && (
                <div style={{ color: "#eb5757" }}>
                  {L(data?.message)}{" "}
                  {data?.message ==
                    stackingPlanDetailMessageKeys.YouAreBlocked && (
                    <Countdown
                      endDate={data?.willUnblockIn}
                      startDate={now.toString()}
                    />
                  )}
                </div>
              )}
            </div>
          )}
        >
          <Row gutter={[8, 8]}>
            <Col sm={{ span: 6 }} xs={{ span: 12 }} className="text-semi-bold">
              {L("UNIT_CREATE_BOOKING_UNIT_CODE")}
            </Col>
            <Col sm={{ span: 6 }} xs={{ span: 12 }}>
              {data?.unit?.unitName}
            </Col>
            <Col sm={{ span: 6 }} xs={{ span: 12 }} className="text-semi-bold">
              {L("UNIT_CREATE_BOOKING_UNIT_TYPE")}
            </Col>
            <Col sm={{ span: 6 }} xs={{ span: 12 }}>
              {data?.unit?.unitType?.name}
            </Col>

            {/* X01 : Loại thấp tầng */}
            {/* X02 : Loại cao tầng */}

            {/* Loại thấp tầng */}
            {data?.unit?.maT_GROUP1 === "X01" && (
              <>
                <Col
                  sm={{ span: 6 }}
                  xs={{ span: 12 }}
                  className="text-semi-bold"
                >
                  {L("UNIT_CREATE_BOOKING_UNIT_PRICE_INCLUDE_VAT")}
                </Col>
                <Col sm={{ span: 6 }} xs={{ span: 12 }}>
                  {formatNumber(data?.unit?.priceIncludingVAT)}
                </Col>

                <Col
                  sm={{ span: 6 }}
                  xs={{ span: 12 }}
                  className="text-semi-bold"
                >
                  {L("UNIT_CREATE_BOOKING_UNIT_SIZE_KV")}
                </Col>
                <Col sm={{ span: 6 }} xs={{ span: 12 }}>
                  {formatNumberFloat(data?.unit?.dienTichKV)}
                </Col>
              </>
            )}
            {/* Loại cao tầng */}
            {data?.unit?.maT_GROUP1 === "X02" && (
              <>
                <Col
                  sm={{ span: 6 }}
                  xs={{ span: 12 }}
                  className="text-semi-bold"
                >
                  {L("UNIT_CREATE_BOOKING_UNIT_PRICE_NO_VAT")}
                </Col>
                <Col sm={{ span: 6 }} xs={{ span: 12 }}>
                  {formatNumber(data?.unit?.price)}
                </Col>
                <Col
                  sm={{ span: 6 }}
                  xs={{ span: 12 }}
                  className="text-semi-bold"
                >
                  {L("UNIT_CREATE_BOOKING_UNIT_USABLE_SIZE")}
                </Col>
                <Col sm={{ span: 6 }} xs={{ span: 12 }}>
                  {formatNumber(data?.unit?.usableSize)}
                </Col>
              </>
            )}

            {!data?.unit?.maT_GROUP1 && (
              <>
                <Col
                  sm={{ span: 6 }}
                  xs={{ span: 12 }}
                  className="text-semi-bold"
                >
                  {L("UNIT_CREATE_BOOKING_UNIT_PRICE_INCLUDE_VAT")}
                </Col>
                <Col sm={{ span: 6 }} xs={{ span: 12 }}>
                  {formatNumber(data?.unit?.priceIncludingVAT)}
                </Col>
                <Col
                  sm={{ span: 6 }}
                  xs={{ span: 12 }}
                  className="text-semi-bold"
                >
                  {L("UNIT_CREATE_BOOKING_UNIT_SIZE_KV")}
                </Col>
                <Col sm={{ span: 6 }} xs={{ span: 12 }}>
                  {formatNumberFloat(data?.unit?.dienTichKV)}
                </Col>

                <Col
                  sm={{ span: 6 }}
                  xs={{ span: 12 }}
                  className="text-semi-bold"
                >
                  {L("UNIT_CREATE_BOOKING_UNIT_PRICE_NO_VAT")}
                </Col>
                <Col sm={{ span: 6 }} xs={{ span: 12 }}>
                  {formatNumber(data?.unit?.price)}
                </Col>
                <Col
                  sm={{ span: 6 }}
                  xs={{ span: 12 }}
                  className="text-semi-bold"
                >
                  {L("UNIT_CREATE_BOOKING_UNIT_USABLE_SIZE")}
                </Col>
                <Col sm={{ span: 6 }} xs={{ span: 12 }}>
                  {formatNumber(data?.unit?.usableSize)}
                </Col>
              </>
            )}

            <Col sm={{ span: 24 }}>
              {L(
                "UNIT_CREATE_BOOKING_EXISTING_BOOKING_{0}",
                data?.bookings?.filter(
                  (i) =>
                    i.statusId !== BookingStatusEnum.CANCELLED &&
                    i.statusId !== BookingStatusEnum.EXPIRED
                )?.length
              )}
            </Col>
            {isAdminStaff && (
              <Col sm={{ span: 24 }}>
                <DataTable>
                  <Table
                    columns={columns}
                    dataSource={data?.bookings}
                    pagination={false}
                    scroll={{
                      x: "max-content",
                      y: "40vh",
                    }}
                    loading={bookingStore.detailLoading}
                  />
                </DataTable>
              </Col>
            )}
          </Row>
        </Modal>
      )
    }
  )
)

export default withRouter(UnitStackingPlanInfoModal)
