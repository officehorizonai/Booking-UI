import { useEffect, useState } from "react"

import { L } from "@lib/abpUtility"
import { Badge, Checkbox, Col, Form, Row } from "antd"
// import companyService from "@services/clientManagement/companyService";
import withRouter from "@components/Layout/Router/withRouter"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"

import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import FormNumber from "@components/FormItem/FormNumber"
import FormSelect from "@components/FormItem/FormSelect"
import {
  BookingPaymentStatusEnum,
  BookingStatusEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import { RenderCountDownByMinute } from "@lib/helper"
import rules from "@utils/validation"
import { useWatch } from "antd/es/form/Form"
import dayjs from "dayjs"

const bookingPaymentStatus = getOptionsFromEnum(
  BookingPaymentStatusEnum,
  "PAYMENT_STATUS"
)

interface IProps {
  appDataStore: AppDataStore
  disable: boolean
  isCreateInFloorMap?: boolean
  detailData: any
  isAdminStaff?: boolean
  id: any
  form: any
}

const PanelBookingInfor = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const {
      appDataStore: { carts, listBookingStatus },
    } = props
    const cartId = useWatch("cartId", props.form)
    const [priority, setPriority] = useState<any>(0)
    useEffect(() => {
      setPriority(props.detailData?.order || 0)
    }, [props.detailData])
    useEffect(() => {
      if (cartId) {
        const cartInfo = carts?.find((i) => i.id === cartId)
        props.form.setFieldsValue({
          // bookingDate: dayjs(),
          expiredDate: dayjs(cartInfo?.endBooking),
          depositAmountForBooking: props.detailData?.depositAmountForBooking,
        })
      }
    }, [cartId])
    const onchangeCart = async () => {
      props.form?.setFieldsValue({ unitId: undefined, unit: undefined })
    }

    const renderTimeCountdown = () => {
      let comp = <></>
      if (props.isAdminStaff) {
        switch (props.detailData?.statusId) {
          case BookingStatusEnum.UPDATED_DEPOSITED_UNC:
          case BookingStatusEnum.UPDATED_PURCHASE_UNC:
          case BookingStatusEnum.UPDATED_DEPOSIT_SLIP:
            comp = (
              <Form.Item
                name="approvalExpiredIn"
                label={L("BOOKING_DETAIL_APPROVAL_TIME_REMAINING")}
              >
                <div className="card-remaining">
                  <RenderCountDownByMinute
                    expiryDate={props.detailData?.willAdminApprovalExpiredIn}
                  />
                </div>
              </Form.Item>
            )
            break
          case BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC:
          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC:
          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP:
            comp = (
              <Form.Item
                name="expiredIn"
                label={L("BOOKING_DETAIL_SUBMIT_TIME_REMAINING")}
              >
                <div className="card-remaining">
                  <RenderCountDownByMinute
                    expiryDate={props.detailData?.willExpiredIn}
                  />
                </div>
              </Form.Item>
            )
            break
          default:
            comp = <></>
            break
        }
      } else {
        switch (props.detailData?.statusId) {
          case BookingStatusEnum.WAITING_FOR_UPDATE_PURCHASE_UNC:
          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSITED_UNC:
          case BookingStatusEnum.WAITING_FOR_UPDATE_DEPOSIT_SLIP:
            comp = (
              <Form.Item
                name="expiredIn"
                label={L("BOOKING_DETAIL_SUBMIT_TIME_REMAINING")}
              >
                <div className="card-remaining">
                  <RenderCountDownByMinute
                    expiryDate={props.detailData?.willExpiredIn}
                  />
                </div>
              </Form.Item>
            )
            break
          case BookingStatusEnum.EXPIRED:
          case BookingStatusEnum.CANCELLED:
          case BookingStatusEnum.CANCEL_REQUEST:
          case BookingStatusEnum.APPROVED_DEPOSIT_SLIP:
            comp = <></>
            break
          default:
            comp = (
              <Form.Item name="order" label={L("BOOKING_DETAIL_PRIORITY")}>
                <div className="flex gap-2 center-items">
                  <Badge showZero count={priority} />
                </div>
              </Form.Item>
            )
            break
        }
      }
      return <Col sm={{ span: 12 }}>{comp}</Col>
    }

    return (
      <>
        <Row gutter={[8, 0]}>
          <Col sm={{ span: 12 }}>
            <FormSelect
              label={L("BOOKING_DETAIL_CART")}
              name="cartId"
              options={carts}
              onChange={onchangeCart}
              disabled={props.disable || props.id || props.isCreateInFloorMap}
              rule={rules.required}
            />
          </Col>
          {props.id && renderTimeCountdown()}

          {props.id && (
            <>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("BOOKING_DETAIL_BOOKING_CODE")}
                  name="id"
                  rules={rules.unRequired}
                  placeholder={L("BOOKING_DETAIL_BOOKING_CODE_AUTO_GENERATED")}
                  disabled
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("BOOKING_DETAIL_BOOKING_STATUS")}
                  name="statusId"
                  options={listBookingStatus}
                  disabled
                />
              </Col>
            </>
          )}

          <Col sm={{ span: 12 }}>
            <FormDatePicker
              label={L("CUSTOMER_DETAIL_BOOKING_DATE")}
              name="bookingDate"
              disabled
            />
          </Col>

          <Col sm={{ span: 12 }}>
            <FormDatePicker
              label={L("CUSTOMER_DETAIL_EXPIRED_DATE")}
              name="expiredDate"
              disabled
            />
          </Col>

          {props.id && (
            <Col sm={{ span: 12 }}>
              <FormSelect
                label={L("BOOKING_DETAIL_PAYMENT_STATUS")}
                name="paymentStatus"
                options={bookingPaymentStatus}
                disabled
              />
            </Col>
          )}
          <Col sm={{ span: 12 }}>
            <FormNumber
              label={L("BOOKING_DETAIL_BOOKING_AMOUNT")}
              name="depositAmountForBooking"
              disabled={props.disable}
            />
          </Col>
          <Col sm={{ span: 4 }}></Col>
          <Col sm={{ span: 20 }}>
            <Checkbox checked />{" "}
            {L("BOOKING_RESERVATION_ALOW_EXPLOIT_CUSTOMER_INFORMATION")}
          </Col>
          <Col sm={{ span: 4 }}></Col>
          <Col sm={{ span: 20 }}>
            <Form.Item name="hasBankCover" valuePropName="checked">
              <Checkbox disabled={props.disable}>
                {L("BOOKING_RESERVATION_HAS_BANK_COVER_CUSTOMER_INFORMATION")}
              </Checkbox>
            </Form.Item>
          </Col>
        </Row>
      </>
    )
  })
)

export default withRouter(PanelBookingInfor)
