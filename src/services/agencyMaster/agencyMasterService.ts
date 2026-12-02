import { LNotification } from "@lib/abpUtility"
import { notifySuccess } from "@lib/helper"
import { TradingFloorDetailModel } from "@models/tradingFloor/TradingFloorDetailModel"
import { UseUserInfoTradingFloorModelModel } from "@models/tradingFloor/UserInfoTradingFloorModel"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import http from "@services/httpService"

class AgencyMasterService {
  public async create(body: any) {
    const result = await http.post(
      "api/services/app/AgencyMasters/Create",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async update(body: any) {
    const result = await http.put("api/services/app/AgencyMasters/Update", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/AgencyMasters/GetAll", {
      params,
    })
    const result = res.data.result

    return result
  }

  public async get(id: number) {
    const res = await http.get("api/services/app/AgencyMasters/Get", {
      params: { id },
    })
    const result = TradingFloorDetailModel.assign(res.data.result)
    return result
  }

  public async deactivate(id) {
    await http.delete("api/services/app/AgencyMasters/Delete", {
      params: { id },
    })
  }

  public async getAllUserByTradingFloorId(
    params: any
  ): Promise<PagedResultDto<any>> {
    const res = await http.get(
      "api/services/app/AgencyMasters/GetUserByAgencyId",
      {
        params,
      }
    )
    const result = res.data.result

    return result
  }

  public async getExistPhone(phone: string) {
    const res = await http.get("api/services/app/AgencyMasters/GetExistPhone", {
      params: { phone },
    })
    const result = UseUserInfoTradingFloorModelModel.assign(res.data.result)
    return result
  }

  public async getListAgencyMaster(params: any): Promise<any[]> {
    const res = await http.get(
      "api/services/app/AgencyMasters/GetListAgencyMaster",
      {
        params,
      }
    )
    const result = res.data.result

    return result
  }

  public async assignUser(body: any) {
    const result = await http.post(
      "api/services/app/AgencyMasters/AssignUser",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async getAllCartByAgencyMaster(
    params: any
  ): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/AgencyMasters/GetCard", {
      params,
    })
    const result = res.data.result

    return result
  }

  public async activateOrDeactivate(id: number, isActive) {
    const res = await http.post(
      "/api/services/app/AgencyMasters/Active",
      { id },
      { params: { isActive } }
    )
    return res.data
  }
  public async getCurrent() {
    const result = await http.get("api/services/app/AgencyMasters/GetCurrent")

    return result.data.result
  }

  public async getListForAdmin(params?): Promise<any> {
    const res = await http.get(
      "/api/services/app/AgencyMasters/GetListForAdmin",
      { params }
    )
    const { result } = res.data

    return result
  }
}

export default new AgencyMasterService()
