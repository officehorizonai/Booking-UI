import http from "@services/httpService"
import { L, LNotification } from "@lib/abpUtility"
import { notifyError, notifySuccess } from "@lib/helper"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import {
  CustomerForMergeModel,
  CustomerModel,
  CustomerUpdateModel,
} from "@models/customer/customerModel"

class CustomerService {
  public async create(body: any) {
    const newBody = CustomerUpdateModel.assign(body)

    const res = await http.post("api/services/app/Customers/Create", newBody)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async update(body: any) {
    const newBody = CustomerUpdateModel.assign(body)

    const res = await http.put("api/services/app/Customers/Update", newBody)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async activateOrDeactivate(id: number, isActive) {
    const res = await http.post(
      "api/services/app/Customers/Active",
      { id },
      { params: { isActive } }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }

  public async bulkActive(id: number[]) {
    const res = await http.post("api/services/app/Customers/BulkActive", id)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }
  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Customers/GetAll", { params })
    return res.data.result
  }
  public async get(id: number, isViewFull: boolean = false): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/Customers/GetById", {
      params: { id, isViewFull },
    })
    const { result } = res.data
    return CustomerModel.assign(result)
  }

  public async getForMerge(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/Customers/GetById", {
      params: { id },
    })
    const { result } = res.data
    return CustomerForMergeModel.assign(result)
  }
  public async mergeCustomer(body: any) {
    const res = await http.post(
      "api/services/app/Customers/MergeCustomer",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }
}

export default new CustomerService()
