import http from "@services/httpService"
import { L, LNotification } from "@lib/abpUtility"
import { notifyError, notifySuccess } from "@lib/helper"
import { PagedResultDto } from "@services/dto/pagedResultDto"

class LoanProgramService {
  public async createOrUpdate(body: any) {
    const res = await http.post(
      "/api/services/app/LoanProgram/CreateOrUpdate",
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
      "api/services/app/LoanProgram/Active",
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
    const res = await http.get("api/services/app/LoanProgram/Get", {
      params: { id },
    })
    const { result } = res.data
    return result
  }

  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/LoanProgram/GetAll", {
      params,
    })
    return res.data.result
  }
  public async getList(params?: any): Promise<any[]> {
    const res = await http.get("api/services/app/LoanProgram/GetList", {
      params,
    })
    const { result } = res.data
    return result
  }

  public async getListForAdmin(params: any): Promise<any[]> {
    const res = await http.get("api/services/app/LoanProgram/GetListForAdmin", {
      params,
    })
    const { result } = res.data
    return result
  }
}

export default new LoanProgramService()
