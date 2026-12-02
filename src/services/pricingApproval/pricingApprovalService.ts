import http from "@services/httpService"
import { L, LNotification } from "@lib/abpUtility"
import { notifyError, notifySuccess } from "@lib/helper"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import { RequestPriceModel } from "@models/requestPrice/requestPriceModel"

class PricingApprovalService {
  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/PricingApproval/GetAll", {
      params,
    })
    return res.data.result
  }
  public async get(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/PricingApproval/Get", {
      params: { id },
    })
    const { result } = res.data
    return RequestPriceModel.assign(result)
  }

  public async createOrUpdate(body: any) {
    const res = await http.post(
      "api/services/app/PricingApproval/CreateOrUpdate",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async active(id: number) {
    const res = await http.delete("api/services/app/PricingApproval/Active", {
      params: { id },
    })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }

  public async bulkActive(id: number[]) {
    const res = await http.post(
      "api/services/app/PricingApproval/BulkActive",
      id
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }

  public async getOverview(id: number, body?: any): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.post(
      "api/services/app/PricingApproval/GetOverview",
      body,
      {
        params: { id },
      }
    )
    const { result } = res.data
    return result
  }
}

export default new PricingApprovalService()
