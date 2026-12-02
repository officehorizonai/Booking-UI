import { CustomerModel } from "@models/customer/customerModel"
import dayjs from "dayjs"

export class ContractModel {
  id: any
  constructor() {
    this.id = undefined
  }

  public static assign(obj) {
    if (!obj) return undefined

    const newObj = Object.assign(new ContractModel(), obj)

    newObj.validDate = obj.validDate ? dayjs(obj.validDate) : null
    newObj.expiredDate = obj.expiredDate ? dayjs(obj.expiredDate) : null
    newObj.signedDate = obj.signedDate ? dayjs(obj.signedDate) : null
    // newObj.contractCustomers = CustomerModel.assigns(obj.contractCustomers)

    newObj.contractCustomers = obj.contractCustomers?.map((item) => {
      return { ...item, customer: CustomerModel.assign(item.customer) }
    })
    return newObj
  }

  public static assigns<T>(objs) {
    const results: any[] = []
    objs?.forEach((item) => results.push(this.assign(item)))
    return results
  }
}

export class ContractEventModel {
  id: any
  constructor() {
    this.id = undefined
  }

  public static assign(obj) {
    if (!obj) return undefined

    const newObj = Object.assign(new ContractEventModel(), obj)

    newObj.transferDate = obj.transferDate ? dayjs(obj.transferDate) : null
    newObj.eventDate = obj.eventDate ? dayjs(obj.eventDate) : null
    newObj.spaDate = obj.spaDate ? dayjs(obj.spaDate) : null
    newObj.actualSPADate = obj.actualSPADate ? dayjs(obj.actualSPADate) : null
    newObj.ltlDate = obj.ltlDate ? dayjs(obj.ltlDate) : null
    newObj.actualLTLDate = obj.actualLTLDate ? dayjs(obj.actualLTLDate) : null

    return newObj
  }

  public static assigns<T>(objs) {
    const results: any[] = []
    objs?.forEach((item) => results.push(this.assign(item)))
    return results
  }
}
