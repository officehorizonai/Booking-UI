import { action, makeAutoObservable, observable } from "mobx"
import { PagedResultDto } from "@services/dto/pagedResultDto"
import systemConfigurationService from "@services/system/systemConfigurationService"
import { NotificationMethodEnum } from "@lib/enum"

class SystemConfigurationStore {
  @observable isLoading: boolean = false
  @observable isLoadingDetail: boolean = false
  // Email Server Profile states
  @observable emailSenderProfiles: any[] = []
  @observable currentEmailSenderProfile: any = null
  // SMS provider
  @observable smsSenderProfiles: any[] = []
  @observable currentSmsSenderProfile: any = null
  // Email/SMS Template states
  @observable detailTemplate: any = null
  @observable detailTemplatePrint: any = null
  @observable tableTemplateEmail: PagedResultDto<any> | null = null
  @observable tableTemplateSMS: PagedResultDto<any> | null = null
  @observable templateParameters: any[] = []

  // Print Template states
  @observable tableTemplatePrint: PagedResultDto<any> | null = null

  constructor() {
    makeAutoObservable(this)
  }

  // EMAIL SERVER ACTIONS
  @action
  public async getListEmailSenderProfile(params: any): Promise<any> {
    this.isLoading = true
    try {
      const result = await systemConfigurationService.getListEmailSenderProfile(
        params
      )
      this.emailSenderProfiles = result || []
      return result
    } catch (error) {
      console.error("Error getting email sender profiles:", error)
      throw error
    } finally {
      this.isLoading = false
    }
  }

  @action
  public async getEmailSenderProfile(id: number): Promise<any> {
    this.isLoadingDetail = true
    try {
      const result = await systemConfigurationService.getEmailSenderProfile(id)
      this.currentEmailSenderProfile = result
      return result
    } catch (error) {
      console.error("Error getting email sender profile:", error)
      throw error
    } finally {
      this.isLoadingDetail = false
    }
  }

  @action
  public async createOrUpdateEmailSenderProfile(body: any): Promise<any> {
    this.isLoading = true
    try {
      const result =
        await systemConfigurationService.createOrUpdateEmailSenderProfile(body)
      // Refresh the list after successful create/update
      return result
    } catch (error) {
      console.error("Error creating/updating email sender profile:", error)
      throw error
    } finally {
      this.isLoading = false
    }
  }
  // SMS provider

  // EMAIL SERVER ACTIONS
  @action
  public async getListSmsSenderProfile(params: any): Promise<any> {
    this.isLoading = true
    try {
      const result = await systemConfigurationService.getListSmsSenderProfile(
        params
      )
      this.smsSenderProfiles = result || []
      return result
    } catch (error) {
      console.error("Error getting SMS sender profiles:", error)
      throw error
    } finally {
      this.isLoading = false
    }
  }

  @action
  public async getSmsSenderProfile(id: number): Promise<any> {
    this.isLoadingDetail = true
    try {
      const result = await systemConfigurationService.getSmsSenderProfile(id)
      this.currentSmsSenderProfile = result
      return result
    } catch (error) {
      console.error("Error getting SMS sender profile:", error)
      throw error
    } finally {
      this.isLoadingDetail = false
    }
  }

  @action
  public async createOrUpdateSmsSenderProfile(body: any): Promise<any> {
    this.isLoading = true
    try {
      const result =
        await systemConfigurationService.createOrUpdateSmsSenderProfile(body)
      // Refresh the list after successful create/update
      return result
    } catch (error) {
      console.error("Error creating/updating SMS sender profile:", error)
      throw error
    } finally {
      this.isLoading = false
    }
  }

  // EMAIL/SMS/DOCE TEMPLATE ACTIONS
  @action
  public async getAllTemplatesMap(params: any): Promise<PagedResultDto<any>> {
    this.isLoading = true
    try {
      switch (params.notificationMethod) {
        case NotificationMethodEnum.EMAIL:
          const resulTTableTemplateEmail =
            await systemConfigurationService.getAllTemplatesMap(params)
          this.tableTemplateEmail = resulTTableTemplateEmail
          return resulTTableTemplateEmail
        case NotificationMethodEnum.SMS:
          const resulTtableTemplateSMS =
            await systemConfigurationService.getAllTemplatesMap(params)
          this.tableTemplateSMS = resulTtableTemplateSMS
          return resulTtableTemplateSMS
        case NotificationMethodEnum.DocxEditor:
          const resultTableTemplatePrint =
            await systemConfigurationService.getAllTemplatesMapPrint(params)
          this.tableTemplatePrint = resultTableTemplatePrint
          return resultTableTemplatePrint
        default:
          throw new Error("Invalid notification method")
      }
    } finally {
      this.isLoading = false
    }
  }

  @action
  public async getTemplate(id: number): Promise<any> {
    this.isLoading = true
    try {
      const result = await systemConfigurationService.getGetTemplate(id)
      this.detailTemplate = result
      return result
    } finally {
      this.isLoading = false
    }
  }

  @action
  public async getTemplatePrint(id: number): Promise<any> {
    this.isLoading = true
    try {
      const result = await systemConfigurationService.getGetTemplatePrint(id)
      this.detailTemplatePrint = result
      return result
    } finally {
      this.isLoading = false
    }
  }

  @action
  public async createOrUpdateNotificationTemplate(body: any): Promise<any> {
    this.isLoading = true
    try {
      const result =
        await systemConfigurationService.createOrUpdateNotificationTemplate(
          body
        )
      return result
    } catch (error) {
      console.error("Error creating/updating notification template:", error)
      throw error
    } finally {
      this.isLoading = false
    }
  }
  @action
  public async createOrUpdatePrintingTemplate(body: any): Promise<any> {
    this.isLoading = true
    try {
      const result =
        await systemConfigurationService.createOrUpdatePrintingTemplate(body)
      return result
    } catch (error) {
      console.error("Error creating/updating notification template:", error)
      throw error
    } finally {
      this.isLoading = false
    }
  }

  @action
  public async getParameters(params: any): Promise<any> {
    try {
      const result = await systemConfigurationService.GetParameters(params)
      this.templateParameters = result || []
      return result
    } catch (error) {
      console.error("Error getting parameters:", error)
      throw error
    }
  }

  // UTILITY ACTIONS
  @action
  public clearCurrentEmailSenderProfile(): void {
    this.currentEmailSenderProfile = null
  }
  @action
  public clearCurrentSmsSenderProfile(): void {
    this.currentSmsSenderProfile = null
  }
  @action
  public clearDetailTemplate(): void {
    this.detailTemplate = null
    this.detailTemplatePrint = null
  }
  @action
  public clearTemplateParameters(): void {
    this.templateParameters = []
  }
}

export default SystemConfigurationStore
