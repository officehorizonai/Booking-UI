import http from "@services/httpService"
import { L, LNotification } from "@lib/abpUtility"
import { notifyError, notifySuccess } from "@lib/helper"
import { PagedResultDto } from "@services/dto/pagedResultDto"

class ConfigurationPaymentService {
  public async create(body: any) {
    const res = await http.post(
      "/api/services/app/ConfigurationPayment/Create",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async update(body: any) {
    const res = await http.put(
      "/api/services/app/ConfigurationPayment/Update",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async active(id: number, isActive) {
    const res = await http.post(
      "api/services/app/ConfigurationPayment/Active",
      { id },
      { params: { isActive } }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }

  public async get(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/ConfigurationPayment/Get", {
      params: { id },
    })
    const { result } = res.data
    return result
  }

  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/ConfigurationPayment/GetAll", {
      params,
    })
    return res.data.result
  }
  public async getList(): Promise<any[]> {
    const res = await http.get(
      "api/services/app/ConfigurationPayment/GetList",
      {
        params: { isActive: true },
      }
    )
    const { result } = res.data
    return result
  }
}

export default new ConfigurationPaymentService()
