import { LNotification } from "@lib/abpUtility"
import { notifySuccess } from "@lib/helper"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import http from "@services/httpService"

class ManagerSyncService {
  public async getAllSyncingLogs(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/LandSoft/GetAllSyncingLogs", {
      params,
    })
    return res.data.result
  }

  public async retrySync(body: any) {
    const res = await http.post("/api/services/app/LandSoft/Retry", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async getAllEmailSentLog(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/TemplateNotify/GetAllEmailSentLog",
      {
        params,
      }
    )
    return res.data.result
  }

  public async resendMail(body: any) {
    const res = await http.post(
      "/api/services/app/TemplateNotify/ResendEmail",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }
}

export default new ManagerSyncService()
