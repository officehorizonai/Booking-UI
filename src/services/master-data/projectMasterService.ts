import { notifyError, notifySuccess } from "@lib/helper"
import http from "../httpService"
import { L, LNotification } from "@lib/abpUtility"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import { ProjectMasterDetailModel } from "@models/project/projectModel"

class ProjectMasterService {
  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Project/GetAll", {
      params,
    })
    return res.data.result
  }

  public async get(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/Project/Get", {
      params: { id },
    })
    const { result } = res.data

    return ProjectMasterDetailModel.assign(result)
  }
  public async createOrUpdate(body: any) {
    const res = await http.post("api/services/app/Project/CreateOrUpdate", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }
  public async active(id: number, isActive) {
    const res = await http.post(
      "api/services/app/Project/Active",
      { id },
      { params: { isActive } }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }

  public async GetListTownshipForAdmin(params?: any): Promise<any> {
    const res = await http.get("/api/services/app/Township/GetListForAdmin", {
      params,
    })
    const { result } = res.data

    return result
  }

  // ProjectConfig
  public async getProjectSetting(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/Project/GetProjectSetting", {
      params: { id },
    })
    const { result } = res.data

    return result
  }

  public async createOrUpdateSettings(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/Project/CreateOrUpdateSettings",
      body
    )
    const { result } = res.data
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result
  }

  public async insertProjectUser(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/Project/InsertProjectUser",
      body
    )
    const { result } = res.data
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result
  }

  public async deleteProjectUser(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/Project/DeleteProjectUser",
      body
    )
    const { result } = res.data
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result
  }
}

export default new ProjectMasterService()
