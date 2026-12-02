import http from "@services/httpService"
import { L, LNotification } from "@lib/abpUtility"
import { notifyError, notifySuccess } from "@lib/helper"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import { ContractEventModel } from "@models/contract/contractModel"
import { ContractEventTypeEnum } from "@lib/enum"

class ContractEventService {
  public async get(id: number): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }
    const res = await http.get("api/services/app/ContractEvent/GetEvent", {
      params: { id },
    })
    const { result } = res.data
    return ContractEventModel.assign(result)
  }

  public async getAll(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/ContractEvent/GetAllEvents", {
      params,
    })
    return res.data.result
  }

  // CONTRACT EVENT

  public async createOrUpdate(body: any) {
    let url = ""
    switch (body.type) {
      case ContractEventTypeEnum.DACancel:
        url = "api/services/app/ContractEvent/CreateOrUpdateCancelDA"
        break
      case ContractEventTypeEnum.DA2SPA:
        url = "api/services/app/ContractEvent/CreateOrUpdateTransferDAToSPA"
        break
      case ContractEventTypeEnum.DA2LTL:
        url = "api/services/app/ContractEvent/CreateOrUpdateTransferDAToLTL"
        break
      case ContractEventTypeEnum.DATransfer:
        url = "api/services/app/ContractEvent/CreateOrUpdateTransferDA"
        break
      case ContractEventTypeEnum.SPACancel:
        url = "api/services/app/ContractEvent/CreateOrUpdateCancelSPA"
        break
      case ContractEventTypeEnum.SPATransfer:
        url = "api/services/app/ContractEvent/CreateOrUpdateTransferSPA"
        break
      case ContractEventTypeEnum.LTLCancel:
        url = "api/services/app/ContractEvent/CreateOrUpdateCancelLTL"
        break
      case ContractEventTypeEnum.LTLTransfer:
      case ContractEventTypeEnum.LTL2SPA:
        url = "api/services/app/ContractEvent/CreateOrUpdateTransferLTL"

        break
      default:
        notifyError(L("ERROR"), L("CONTRACT_EVENT_TYPE_NOT_FOUND"))
        return
    }

    const res = await http.post(url, body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("CREATE_CONTRACT_EVENT_SUCCESSFULLY")
    )
    return res.data.result
  }
}

export default new ContractEventService()
