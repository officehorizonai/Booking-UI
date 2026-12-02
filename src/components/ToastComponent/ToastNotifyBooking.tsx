import { L } from "@lib/abpUtility"
import { BookingTypeToast } from "@lib/enum"
import { notification } from "antd"
import ContractBlue from "@assets/icons/contract-blue.svg"
import ContractRed from "@assets/icons/contract-red.svg"
import ContractGreen from "@assets/icons/contract-green.svg"
import ContractPurple from "@assets/icons/contract-purple.svg"

export const ToastNotifyBooking = (
  bookingId: number,
  unitName: string,
  type: number
) => {
  notification.config({
    placement: "topRight",
  })

  let message = ""
  let description = `${L("TOAST_BOOKING_ID")} ${bookingId ?? "-"}`
  let icon = ContractBlue
  let unit = `${L("TOAST_UNIT_NAME")} ${unitName ?? "-"}`

  switch (type) {
    case BookingTypeToast.BOOKING_NEED_APPROVAL:
      message = L("BOOKING_NEED_APPROVAL")
      icon = ContractGreen
      break
    case BookingTypeToast.BOOKING_NEED_CANCEL:
      message = L("BOOKING_NEED_CANCEL")
      icon = ContractRed
      break
    case BookingTypeToast.BOOKING_NEED_SUBMIT_UCN:
      message = L("BOOKING_NEED_SUBMIT_UCN")
      icon = ContractPurple
      break
    case BookingTypeToast.BOOKING_NEED_REJECT:
      message = L("BOOKING_NEED_REJECT")
      icon = ContractRed
      break
    case BookingTypeToast.BOOKING_NEED_APPROVED_V2:
      message = L("BOOKING_NEED_APPROVED_V2")
      icon = ContractGreen
      break
    default:
      message = L("DEFAULT_NOTIFICATION")
      icon = ContractBlue
      break
  }

  notification.open({
    message: (
      <>
        <div style={{ fontSize: 14 }}>{message}</div>
        <div
          style={{
            fontWeight: 600,
            fontSize: 18,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            {description}
            <br />
            {unit}
          </div>

          <img src={icon} />
        </div>
      </>
    ),
    onClick: () => {
      console.log("Notification Clicked!", bookingId)
    },
    showProgress: true,
    style: {
      padding: "10px", //  giảm padding để notification thấp hơn
    },
    pauseOnHover: false,
    duration: 5,
    closable: true, //  nút X
  })
}
