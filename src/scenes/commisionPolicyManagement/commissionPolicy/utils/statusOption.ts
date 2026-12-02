import { L } from "@lib/abpUtility"
import { OptionModel } from "@models/global"

export const translateStatusesOption = [
  { value: 0, label: L("ALL") },
  { value: 1, label: L("PENDING") },
  { value: 2, label: L("REJECTED") },
  { value: 3, label: L("APPROVED") },
  { value: 4, label: L("HAVE_CONTRACT_ELIGIBLE") },
  { value: 5, label: L("HAVE_PHASE_ELIGIBLE") },
  { value: 6, label: L("STATUS_END") },
] as OptionModel[]

export const bindStatusFilterValue = (statusValue: any) => {
  switch (statusValue) {
    case "0":
      return undefined
    case "1":
      return false
    default:
      return true
  }
}

export const bindStatusFilterLabel = (statusValue: boolean | undefined) => {
  switch (statusValue) {
    case true:
      return translateStatusesOption[2]
    case false:
      return translateStatusesOption[1]
    default:
      return translateStatusesOption[0]
  }
}

export const getStatusRequestColor = (statusId: number) => {
  switch (statusId) {
    case 1:
      return "#4B5C71"
    case 2:
      return "#2F80ED"
    case 3:
      return "#9B51E0"
    case 4:
      return "#1E854A"
    default:
      return "#E6F9EE"
  }
}

export const getStatusRequestTextColor = (statusId: number) => {
  switch (statusId) {
    case 1:
    case 2:
    case 3:
      return "#E3EEFD"
    case 4:
      return "#E6F9EE"
    default:
      return "#E3EEFD"
  }
}
