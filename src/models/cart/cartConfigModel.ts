import dayjs from "dayjs"

export class CartConfigModel {
  id: any
  uniqueId?: string
  approvalType?: number
  salesPolicies?: any[]
  loanPrograms?: any[]
  isCommonCart?: boolean
  projectId?: number
  startShowCart?: string
  endShowCart?: string
  startBooking?: string
  endBooking?: string
  emailsAll?: string[]
  userIdsAll?: string[]
  agencyMasterNotificationTypeAll?: number
  constructor() {
    this.id = undefined
  }

  public static assign(obj) {
    if (!obj) return undefined

    const newObj = Object.assign(new CartConfigModel(), obj)

    newObj.startBooking = obj.startBooking ? dayjs(obj.startBooking) : null
    newObj.endBooking = obj.endBooking ? dayjs(obj.endBooking) : null
    newObj.depositDeadline = obj.depositDeadline
      ? dayjs(obj.depositDeadline)
      : null
    newObj.depositDeadlineForBooking = obj.depositDeadlineForBooking
      ? dayjs(obj.depositDeadlineForBooking)
      : null
    newObj.confirmDeadline = obj.confirmDeadline
      ? dayjs(obj.confirmDeadline)
      : null
    newObj.sPADepositDeadline = obj.spaDepositDeadline
      ? dayjs(obj.spaDepositDeadline)
      : null
    newObj.emailsAll = obj.notifications[0]?.emails
    newObj.userIdsAll = obj.notifications[0]?.userIds
    newObj.agencyMasterNotificationTypeAll =
      obj.notifications[0]?.agencyMasterNotificationType
    return newObj
  }

  public static assigns<T>(objs) {
    const results: any[] = []
    objs?.forEach((item) => results.push(this.assign(item)))
    return results
  }
}
