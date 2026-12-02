import http from "@services/httpService"
import { L, LNotification } from "@lib/abpUtility"
import { notifyError, notifySuccess } from "@lib/helper"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import { ContractModel } from "@models/contract/contractModel"

class ContractService {
  public async create(body: any) {
    const res = await http.post("api/services/app/Contract/Create", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async update(body: any) {
    const res = await http.put("api/services/app/Contract/Update", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async active(id: number, isActive) {
    const res = await http.post(
      "api/services/app/Contract/Active",
      { id },
      { params: { isActive } }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return res.data
  }

  public async bulkActive(id: number[]) {
    const res = await http.post("api/services/app/Contract/BulkActive", id)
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
    const res = await http.get("api/services/app/Contract/Get", {
      params: { id },
    })
    const { result } = res.data
    return ContractModel.assign(result)
  }

  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Contract/GetAll", { params })
    return res.data.result
  }

  public async getAllForPinkBook(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/Contract/GetAllForPinkBook", {
      params,
    })
    return res.data.result
  }
  public async calculateContractValue(body: any) {
    const res = await http.post(
      "api/services/app/Contract/CalculateContract",
      body
    )
    return res.data.result
  }
  public async getAuditLog(id: any) {
    const res = await http.get("api/services/app/Contract/GetAuditLogs", {
      params: { id },
    })
    return res.data.result
  }

  // CONTRACT PAYMENT SCHEDULE

  public async getPaymentScheduleDetails(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get(
      "api/services/app/Contract/GetPaymentScheduleDetails",
      {
        params: { id },
      }
    )
    const { result } = res.data
    return result
  }
  public async createOrUpdateContractPaymentSchedule(body: any) {
    const res = await http.post(
      "api/services/app/Contract/CreateOrUpdateContractPaymentSchedule",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async getListBookingForContract(params: any): Promise<any[]> {
    const res = await http.get(
      "/api/services/app/Booking/GetListBookingForContract",
      {
        params,
      }
    )
    return res.data.result
  }
}

export default new ContractService()
