import { L } from "@lib/abpUtility"
import { Collapse } from "antd"
import { inject, observer } from "mobx-react"
import FormContract from "./components/FormContract"
import FormCustomerList from "./components/FormCustomerList"
import FormAgencyAndProduct from "./components/FormAgencyAndProduct"
import FormPaymentSchedule from "./components/FormPaymentSchedule"

const { Panel } = Collapse

type Props = {
  listBookingFromContract: any[]
  formRef: any
  contractDetail?: any
  isFromModuleBooking?: boolean
}

const EditContractFormBookingModal = inject()(
  observer(({ isFromModuleBooking = false, ...props }: Props) => {
    return (
      <div
        style={{
          padding: "5px",
        }}
      >
        <Collapse bordered activeKey={[1, 2, 3, 4]}>
          <Panel
            header={
              <span
                style={{
                  color: "#AC9D64",
                  fontSize: 15,
                  fontWeight: 600,
                }}
              >
                {L("CONTRACT_BOOKING_INFO_CONTRACT")}
              </span>
            }
            forceRender
            showArrow={false}
            className="collapse-panel-cusstom mb-1"
            key={"1"}
          >
            <FormContract
              isFromModuleBooking={isFromModuleBooking}
              bookingInfo={props.contractDetail?.booking}
              formRef={props.formRef}
              listBookingFromContract={props.listBookingFromContract}
            />
          </Panel>
          <Panel
            header={
              <span
                style={{
                  color: "#AC9D64",
                  fontSize: 15,
                  fontWeight: 600,
                }}
              >
                {L("CONTRACT_DETAIL_KHACH_HANG")}
              </span>
            }
            forceRender
            showArrow={false}
            className="collapse-panel-cusstom mb-1"
            key={"2"}
          >
            <FormCustomerList
              bookingInfo={props.contractDetail?.booking}
              formRef={props.formRef}
            />
          </Panel>
          <Panel
            header={
              <span
                style={{
                  color: "#AC9D64",
                  fontSize: 15,
                  fontWeight: 600,
                }}
              >
                {L("CONTRACT_DETAIL_DON_VI_BAN_HANG")}{" "}
              </span>
            }
            forceRender
            showArrow={false}
            className="collapse-panel-cusstom mb-1"
            key={"3"}
          >
            <FormAgencyAndProduct
              bookingInfo={props.contractDetail?.booking}
              unitInfo={props.contractDetail?.unit}
              isContractFromBooking={true}
              formRef={props.formRef}
            />
          </Panel>

          <Panel
            header={
              <span
                style={{
                  color: "#AC9D64",
                  fontSize: 15,
                  fontWeight: 600,
                }}
              >
                {L("CONTRACT_DETAIL_CHINH_SACH_BAN_HANG")}
              </span>
            }
            forceRender
            showArrow={false}
            className="collapse-panel-cusstom mb-1"
            key={"3"}
          >
            <FormPaymentSchedule
              formRef={props.formRef}
              contractDetail={props.contractDetail}
            />
          </Panel>
        </Collapse>
      </div>
    )
  })
)

export default EditContractFormBookingModal
