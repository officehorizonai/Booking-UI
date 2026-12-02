import { L, LNotification } from "@lib/abpUtility"
import { notifyError, notifySuccess } from "@lib/helper"
import http from "@services/httpService"

class CommissionWBS {
  public async create(body: any) {
    const res = await http.post(
      "api/services/app/Commission/CreateCommissionWBS",
      body
    )
    const result = res.data.result
    if (result?.success === false) {
      return result
    }
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result
  }

  public async update(body: any) {
    const res = await http.put(
      "api/services/app/Commission/UpdateCommissionWBS",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async delete(id: any) {
    const res = await http.delete(
      "api/services/app/Commission/DeleteCommissionWBS",
      {
        params: { id },
      }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async get(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/Commission/GetCommissionWBS", {
      params: { id },
    })
    const { result } = res.data
    return result
  }

  public async getAll(params: any) {
    const res = await http.get(
      "api/services/app/Commission/GetAllCommissionWBS",
      { params }
    )
    return res.data.result
  }
}

export default new CommissionWBS()
