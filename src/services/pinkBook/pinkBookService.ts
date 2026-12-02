import http from "@services/httpService"
import { L, LNotification } from "@lib/abpUtility"
import { notifyError, notifySuccess } from "@lib/helper"
import { PagedResultDto } from "@services/dto/pagedResultDto"

import { PinkBookModel } from "@models/pinkBook/pinkBookModel"

class PinkBookService {
  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/PinkBook/GetAll", {
      params,
    })
    return res.data.result
  }
  public async get(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/PinkBook/Get", {
      params: { id },
    })
    const { result } = res.data
    return PinkBookModel.assign(result)
  }

  // BATCH
  public async createBatch(body: any) {
    const res = await http.post("api/services/app/PinkBook/CreateBatch", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async updateBatch(body: any) {
    const res = await http.put("api/services/app/PinkBook/UpdateBatch", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async deleteBatch(id: number) {
    const res = await http.delete("api/services/app/PinkBook/DeleteBatch", {
      params: { id },
    })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }

  public async bulkDeleteBatch(id: number[]) {
    const res = await http.post("api/services/app/PinkBook/BulkDeleteBatch", id)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }

  public async getBatch(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/PinkBook/GetBatch", {
      params: { id },
    })
    const { result } = res.data
    return result
  }

  public async getAllBatch(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/PinkBook/GetAllBatch", {
      params,
    })
    return res.data.result
  }
}

export default new PinkBookService()
