import type { PagedResultDto } from "../../services/dto/pagedResultDto"
import http from "../httpService"
import { L, LNotification } from "../../lib/abpUtility"
import { notifyError, notifySuccess } from "../../lib/helper"
import dayjs from "dayjs"
import {
  RowUnitModel,
  UnitUpdateMasterModel,
  UnitUpdateModel,
} from "@models/project/unitModel"
import { downloadFile } from "@lib/helperFile"
import { ignoreBodyByModel } from "@models/global"

class UnitService {
  public async create(body: UnitUpdateMasterModel) {
    const filteredBody = ignoreBodyByModel(body, UnitUpdateMasterModel)

    const result = await http.post(
      "api/services/app/Unit/CreateMasterData",
      filteredBody
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async update(body: UnitUpdateMasterModel) {
    //body ignore other model

    const filteredBody = ignoreBodyByModel(body, UnitUpdateMasterModel)

    const result = await http.put(
      `api/services/app/Unit/UpdateMasterData`,
      filteredBody
    )
    // notifySuccess(
    //   LNotification("SUCCESS"),
    //   LNotification("SAVING_SUCCESSFULLY")
    // )
    return result.data.result
  }

  public async updateDetail(body: UnitUpdateModel) {
    const filteredBody = ignoreBodyByModel(body, UnitUpdateModel)

    const result = await http.put(
      `api/services/app/Unit/UpdateDetail`,
      filteredBody
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  public async delete(id: number) {
    const result = await http.delete("api/services/app/Residents/Delete", {
      params: { id },
    })
    return result.data
  }

  public async activateOrDeactivate(id: number, isActive) {
    const result = await http.post(
      "api/services/app/Unit/Active",
      { id },
      { params: { isActive } }
    )
    return result.data
  }

  public async get(id: number): Promise<any> {
    if (!id) {
      notifyError(L("Error"), L("EntityNotFound"))
    }

    const result = await http.get(`api/services/app/Unit/Get`, {
      params: { id },
    })
    if (result.data.result && result.data.result.birthDate) {
      result.data.result.birthDate = dayjs(result.data.result.birthDate)
    }
    return result.data.result
  }

  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Unit/GetAll", {
      params,
    })
    const { result } = res.data
    result.items = RowUnitModel.assigns(result.items)

    return result
  }
  public async GetAllForCart(body: any): Promise<PagedResultDto<any>> {
    const res = await http.post("api/services/app/Unit/GetAllForCart", body)
    const { result } = res.data
    result.items = RowUnitModel.assigns(result.items)

    return result
  }

  public async getAllUnitMatchingInquiry(
    params: any
  ): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Unit/GetMatchingUnit", {
      params,
    })
    const { result } = res.data
    result.items = RowUnitModel.assigns(result.items)

    return result
  }

  public async getUnits(params) {
    if (!params.skipCount) {
      params.skipCount = 0
    }
    if (!params.maxResultCount) {
      params.maxResultCount = 20
    }
    const response = await http.get("api/services/app/Units/GetUnits", {
      params,
    })
    return response.data.result.items
  }
  public async getListReadyForHandover(params) {
    const response = await http.get(
      "api/services/app/Unit/GetListReadyForHandover",
      {
        params,
      }
    )
    return response.data.result
  }
  public async getListFloorByTower(towerId): Promise<any> {
    const res = await http.get("api/services/app/Unit/GetListFloorByTower", {
      params: { towerId },
    })
    const { result } = res.data
    return result
  }
  public async getList(params: any): Promise<any> {
    const res = await http.get("api/services/app/Unit/GetList", {
      params,
    })
    const { result } = res.data

    return result
  }

  public async getListForContract(params: any): Promise<any> {
    const res = await http.get("api/services/app/Unit/GetListForContract", {
      params,
    })
    const { result } = res.data

    return result
  }
  public async getListForPriceBook(params: any): Promise<any> {
    const res = await http.get("api/services/app/Unit/GetListForPriceBook", {
      params,
    })
    const { result } = res.data

    return result
  }
  public async exportExcel(params: any): Promise<any> {
    const res = await http.get("api/Export/ExportUnit", {
      params,
      responseType: "blob",
    })
    downloadFile(res.data, "unit.xlsx")
  }

  public async getListUnitPricingHistory(params: any) {
    const res = await http.get(
      "api/services/app/PricingApproval/GetListUnitPricingHistory",
      {
        params,
      }
    )
    return res.data.result
  }
  public async getAuditLog(id: any) {
    const res = await http.get("api/services/app/Unit/GetAuditLogs", {
      params: { id },
    })
    return res.data.result
  }

  public async getListUnitForBooking(params: any): Promise<any> {
    const res = await http.get("api/services/app/Unit/GetListForBooking", {
      params,
    })
    const result = res.data.result

    return result
  }
}

export default new UnitService()
