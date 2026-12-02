import { notifySuccess } from "@lib/helper"
import http from "../httpService"
import { LNotification } from "@lib/abpUtility"

class ViewService {
  public async createOrUpdate(body: any) {
    const res = await http.post("api/services/app/View/CreateOrUpdate", body)
    return res.data.result
  }
  public async activate(id: number, isActive) {
    const res = await http.post(
      "api/services/app/View/Active",
      { id },
      { params: { isActive } }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }
  public async getList(params?): Promise<any> {
    const res = await http.get("api/services/app/View/GetList", {
      params,
    })
    const { result } = res.data
    return result
  }
}

export default new ViewService()
