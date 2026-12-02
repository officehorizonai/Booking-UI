import { L } from "@lib/abpUtility"
import { Collapse } from "antd"
import { inject, observer } from "mobx-react"
import FormCustomerList from "./FormCustomerList"
import FormAgencyAndProduct from "./FormAgencyAndProduct"
import FormContract from "./FormContract"
import FormPaymentSchedule from "./FormPaymentSchedule"
const { Panel } = Collapse

type Props = {
  listBookingFromContract: any[]
  formRef: any
  bookingInfo?: any
  isFromModuleBooking?: boolean
  isEdit?: boolean
}

const CreateContractFormBookingModal = inject()(
  observer(
    ({ isFromModuleBooking = false, isEdit = false, ...props }: Props) => {
      return (
        <div
          style={{
            padding: isFromModuleBooking ? "15px 15px 0px 15px" : "5px",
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
                bookingInfo={props.bookingInfo}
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
                bookingInfo={props.bookingInfo}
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
                isEdit={isEdit}
                bookingInfo={props.bookingInfo}
                isContractFromBooking={true}
                formRef={props.formRef}
              />
            </Panel>
            {!isFromModuleBooking && (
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
                <FormPaymentSchedule formRef={props.formRef} />
              </Panel>
            )}
          </Collapse>
        </div>
      )
    }
  )
)

export default CreateContractFormBookingModal
