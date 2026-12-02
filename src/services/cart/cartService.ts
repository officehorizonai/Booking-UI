import { LNotification } from "@lib/abpUtility"
import { notifySuccess, renderDateTime } from "@lib/helper"
import { downloadFile } from "@lib/helperFile"
import { CartConfigModel } from "@models/cart/cartConfigModel"
import { CartDetailModel } from "@models/cart/cartDetailModel"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import http from "@services/httpService"
import dayjs from "dayjs"

class CartService {
  public async create(body: any) {
    const result = await http.post("api/services/app/Cart/Create", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async update(body: any) {
    const result = await http.put("api/services/app/Cart/Update", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Cart/GetAll", {
      params,
    })
    const result = res.data.result

    return result
  }

  public async get(id: number) {
    const res = await http.get("api/services/app/Cart/Get", {
      params: { id },
    })
    const result = CartDetailModel.assign(res.data.result)
    return result
  }

  public async getCartConfig(id: number) {
    const res = await http.get("api/services/app/Cart/GetConfiguration", {
      params: { id },
    })
    const result = CartConfigModel.assign(res.data.result)
    return result
  }

  public async getOverview(id: number) {
    const res = await http.get("api/services/app/Cart/GetOverview", {
      params: { id },
    })

    const result = res.data.result

    return result
  }

  public async getOverviewProductInCard(id: number) {
    const res = await http.get("api/services/app/Cart/GetOverviewUnit", {
      params: { id },
    })

    const result = res.data.result

    return result
  }

  public async getAllProductInCard(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Cart/GetUnitInCard", {
      params,
    })
    const result = res.data.result

    return result
  }

  public async getAlllistBrokerage(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/DismantlingRequests/GetAll", {
      params,
    })
    const result = res.data.result

    return result
  }

  public async updateConfiguration(body: any) {
    const result = await http.put(
      "api/services/app/Cart/UpdateConfiguration",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async deActive(id) {
    await http.delete("api/services/app/Cart/Delete", {
      params: { id },
    })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
  }

  public async getAllAgencyMasterByCart(
    params: any
  ): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Cart/GetAgencyMaster", {
      params,
    })
    const result = res.data.result

    return result
  }
  public async GetListAgencyMaster(params: any) {
    const res = await http.get("api/services/app/Cart/GetListAgencyMaster", {
      params,
    })
    const result = res.data.result

    return result
  }

  public async assignAgencyMaster(body: any) {
    const result = await http.post(
      "api/services/app/Cart/AssignAgencyMaster",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async changeDefaultLivingAgencyMaster(body: any) {
    const result = await http.post(
      "api/services/app/Cart/MarkAgencyMasterIsDefaultOnLiving",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async assignProducts(body: any) {
    const result = await http.post("api/services/app/Cart/AssignUnit", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }
  public async getAuditLog(id: any) {
    const res = await http.get("api/services/app/Cart/GetAuditLogs", {
      params: { id },
    })
    return res.data.result
  }

  public async exportCart(params: any, payload: any) {
    const response = await http.post("/api/Export/ExportCart", [...payload], {
      params,
      responseType: "blob",
    })
    downloadFile(response.data, `Carts_${renderDateTime(dayjs())}.xlsx`)
  }

  public async exportProductInCart(params: any, payload: any) {
    const response = await http.post(
      "/api/Export/exportProductInCart",
      [...payload],
      {
        params,
        responseType: "blob",
      }
    )
    downloadFile(
      response.data,
      `Product_in_carts_${renderDateTime(dayjs())}.xlsx`
    )
  }

  public async removeUnit(body: any) {
    const result = await http.post("api/services/app/Cart/RemoveUnit", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async RemoveAgencyMaster(params: any) {
    const result = await http.delete(
      "api/services/app/Cart/RemoveAgencyMaster",
      {
        params,
      }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async getListUserByAgencyId(params: any): Promise<any[]> {
    const res = await http.get(
      "api/services/app/AgencyMasters/GetListUserByAgencyId",
      {
        params,
      }
    )
    return res.data.result
  }

  public async updateAgencyViewSetting(body: any) {
    const result = await http.put(
      "api/services/app/Cart/UpdateAgencyViewSetting",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async getListForAdmin(params?): Promise<any> {
    const res = await http.get("api/services/app/Cart/GetListForAdmin", {
      params,
    })
    const { result } = res.data
    return result
  }

  public async getUserByAgencyId(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get(
      "api/services/app/AgencyMasters/GetUserByAgencyId",
      {
        params,
      }
    )
    const result = res.data.result

    return result
  }

  public async startUpdateHouseUnitStatusCartBegin(body: any) {
    const result = await http.post(
      "api/services/app/Cart/StartUpdateHouseUnitStatusCartBegin",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SEND_SYNC_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async startUpdateHouseUnitStatusCartEnd(body: any) {
    const result = await http.post(
      "api/services/app/Cart/StartUpdateHouseUnitStatusCartEnd",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SEND_SYNC_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async singleUpdateHouseUnitStatusCart(body: any) {
    const result = await http.post(
      "api/services/app/Cart/SingleUpdateHouseUnitStatusCart",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SEND_SYNC_SUCCESSFULLY")
    )
    return result.data.result
  }
}

export default new CartService()
