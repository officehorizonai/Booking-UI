import FormCheckbox from "@components/FormItem/FormCheckbox"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import { L } from "@lib/abpUtility"
import rules from "@utils/validation"
import { Checkbox, Col, Row } from "antd"
import { inject, observer } from "mobx-react"
import withRouter from "@components/Layout/Router/withRouter"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import FormNumber from "@components/FormItem/FormNumber"
import FormSwitch from "@components/FormItem/FormSwitch"
import { useEffect, useState } from "react"

type Props = {
  bookingInfo: any
  listBookingFromContract: any[]
  formRef: any
  appDataStore: AppDataStore
  isFromModuleBooking?: boolean
}

const FormContract = inject(Stores.AppDataStore)(
  observer(({ isFromModuleBooking = false, ...props }: Props) => {
    const [isSelectBooking, setIsSelectBooking] = useState<boolean>(false)
    const [blockSelectBooking, setBlockSelectBooking] = useState<boolean>(false)
    useEffect(() => {
      if (props.bookingInfo) {
        setIsSelectBooking(true)
        setBlockSelectBooking(true)
      } else {
        setIsSelectBooking(false)
        setBlockSelectBooking(true)
      }
    }, [props.bookingInfo])

    const handleCheckboxChange = (isBooked: boolean) => {
      setIsSelectBooking(isBooked)
      props.formRef?.setFieldsValue({
        isBooked: isBooked,
      })
      if (!isBooked) {
        props.formRef?.setFieldsValue({
          bookingId: undefined,
        })
        setBlockSelectBooking(true)
      } else {
        setBlockSelectBooking(false)
      }
    }

    const {
      appDataStore: { listPaymentProgress, listContractType },
    } = props

    return (
      <Row gutter={[8, 8]}>
        <Col span={6}>
          <FormInput
            placeholder={L("CONTRACT_BOOKING_CREATE_MA_HOP_DONG")}
            name="code"
            label={L("CONTRACT_BOOKING_CREATE_MA_HOP_DONG")}
            disabled
          />
        </Col>
        <Col span={6}>
          <FormSelect
            placeholder={L("CONTRACT_DETAIL_LOAI_HOP_DONG")}
            rule={rules.required}
            name="contractTypeId"
            label={L("CONTRACT_DETAIL_LOAI_HOP_DONG")}
            options={listContractType}
          />
        </Col>
        <Col span={6}>
          <FormSelect
            rule={rules.required}
            name="paymentProgressId"
            label={L("CONTRACT_DETAIL_LOAI_THANH_TOAN")}
            options={listPaymentProgress}
          />
        </Col>
        <Col span={0}>
          <FormSwitch name="isBooked" label={""} />
        </Col>
        <Col span={6}>
          <FormSelect
            rule={isSelectBooking ? rules.required : undefined}
            disabled={blockSelectBooking}
            name="bookingId"
            placeholder={L("CONTRACT_DETAIL_CHON_TU_BOOKING")}
            label={
              <div className="d-flex">
                {L("CONTRACT_DETAIL_CHON_TU_BOOKING")}{" "}
                <Checkbox
                  disabled={props.bookingInfo ? true : false}
                  onChange={(e) => handleCheckboxChange(e?.target?.checked)}
                  checked={isSelectBooking}
                />
              </div>
            }
            options={(props.listBookingFromContract ?? []).map((item) => ({
              label: item?.code,
              value: item?.id,
              id: item?.id,
            }))}
          />
        </Col>
        <Col span={6}>
          <FormDatePicker
            rule={rules.required}
            name="validDate"
            label={L("CONTRACT_BOOKING_NGAY_HIEU_LUC")}
          />
        </Col>
        <Col span={6}>
          <FormDatePicker
            name="fromDate"
            label={L("CONTRACT_BOOKING_CREATE_NGAY_BAT_DAU")}
          />
        </Col>
        <Col span={6}>
          <FormDatePicker
            name="toDate"
            label={L("CONTRACT_BOOKING_CREATE_NGAY_KET_THUC")}
          />
        </Col>
        {!isFromModuleBooking ? (
          <Col span={6}>
            <FormDatePicker
              name="expiredDate"
              label={L("CONTRACT_BOOKING_NGAY_THANH_LY")}
            />
          </Col>
        ) : (
          <Col span={6}></Col>
        )}
        <Col span={6}>
          <FormNumber
            name="depositAmount"
            label={L("CONTRACT_BOOKING_CREATE_SO_TIEN_DAT_COC")}
          />
        </Col>
        <Col span={6}>
          <FormDatePicker
            name="contractCreatedDate"
            label={L("CONTRACT_BOOKING_NGAY_TAO_HOP_DONG")}
          />
        </Col>
        <Col span={6}>
          <FormDatePicker
            name="signedDate"
            label={L("CONTRACT_BOOKING_NGAY_KY_HOP_DONG")}
          />
        </Col>

        <Col span={24}>
          <FormInput
            name="description"
            label={L("CONTRACT_BOOKING_CREATE_NOTE")}
          />
        </Col>
        <Col span={24}>
          <FormCheckbox
            name="isActive"
            label={L("CONTRACT_BOOKING_CREATE_ISACTIVE")}
          />
        </Col>
      </Row>
    )
  })
)

export default withRouter(FormContract)
