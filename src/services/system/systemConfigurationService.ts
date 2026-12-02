import { LNotification } from "@lib/abpUtility"
import { notifySuccess } from "@lib/helper"
import { NotificationTemplateDetailModel } from "@models/notificationTemplate"
import { NotificationTemplatePrintDetailModel } from "@models/notificationTemplatePrint"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import http from "@services/httpService"

class SystemConfigurationService {
  // EMAIL SERVER
  public async getListEmailSenderProfile(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/SystemConfiguration/GetListEmailSenderProfile",
      {
        params,
      }
    )
    let { result } = res.data
    return result
  }
  public async getEmailSenderProfile(id): Promise<any> {
    const res = await http.get(
      "api/services/app/SystemConfiguration/GetEmailSenderProfile",
      {
        params: { id },
      }
    )
    const { result } = res.data
    return result
  }
  public async createOrUpdateEmailSenderProfile(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/SystemConfiguration/CreateOrUpdateEmailSenderProfile",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  // SMS provider
  public async getListSmsSenderProfile(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/SystemConfiguration/GetListSmsSenderProfile",
      {
        params,
      }
    )
    let { result } = res.data
    return result
  }
  public async getSmsSenderProfile(id): Promise<any> {
    const res = await http.get(
      "api/services/app/SystemConfiguration/GetSmsSenderProfile",
      {
        params: { id },
      }
    )
    const { result } = res.data
    return result
  }
  public async createOrUpdateSmsSenderProfile(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/SystemConfiguration/CreateOrUpdateSmsSenderProfile",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  // EMAIL SMS
  public async getAllTemplatesMap(params: any): Promise<PagedResultDto<any>> {
    const res = await http.get(
      "api/services/app/TemplateNotify/GetAllTemplatesMap",
      {
        params,
      }
    )
    let { result } = res.data
    return result
  }

  public async getAllTemplatesMapPrint(
    params: any
  ): Promise<PagedResultDto<any>> {
    const res = await http.get(
      "api/services/app/TemplateNotify/GetAllPrintingTemplate",
      {
        params,
      }
    )
    let { result } = res.data
    return result
  }
  public async getGetTemplate(id): Promise<any> {
    const res = await http.get("api/services/app/TemplateNotify/GetTemplate", {
      params: { id },
    })
    const { result } = res.data
    return NotificationTemplateDetailModel.assign(result)
  }

  public async getGetTemplatePrint(id): Promise<any> {
    const res = await http.get("api/services/app/TemplateNotify/GetTemplate", {
      params: { id },
    })
    const { result } = res.data
    return NotificationTemplatePrintDetailModel.assign(result)
  }

  public async getListPrintingTemplate(params?: any): Promise<any> {
    const res = await http.get(
      "api/services/app/TemplateNotify/GetListPrintingTemplate",
      {
        params,
      }
    )
    let { result } = res.data
    return result
  }

  public async createOrUpdateNotificationTemplate(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/TemplateNotify/CreateOrUpdateNotificationTemplate",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async createOrUpdatePrintingTemplate(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/TemplateNotify/CreateOrUpdatePrintingTemplate",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async GetParameters(params): Promise<any> {
    const res = await http.get(
      "api/services/app/TemplateNotify/GetParameters",
      {
        params,
      }
    )
    const { result } = res.data
    return result
  }

  public async getListPrintingTemplateByModule(params?: any): Promise<any> {
    const res = await http.get(
      "api/services/app/TemplateNotify/GetListPrintingTemplateByModule",
      {
        params,
      }
    )
    let { result } = res.data
    return result
  }
}

export default new SystemConfigurationService()
