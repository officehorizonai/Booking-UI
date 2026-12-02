import approvalService from "@services/approval/approvalService"
import fileService from "@services/common/fileService"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import { action, makeAutoObservable, observable } from "mobx"

class ApprovalStore {
  @observable isLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable detailData!: any

  @observable tableUpdateRequestData!: PagedResultDto<any>
  @observable detailUpdateRequestData!: any
  @observable rejectReason!: any

  constructor() {
    makeAutoObservable(this)

    this.tableData = { items: [], totalCount: 0 }
    this.detailData = {}
    this.isLoading = false

    this.tableUpdateRequestData = { items: [], totalCount: 0 }
    this.detailUpdateRequestData = {}
    this.rejectReason = {}
  }

  @action
  async createOrUpdatePosition(body: any, deleteIds?) {
    await approvalService.CreateOrUpdatePosition(body)

    if (deleteIds && deleteIds.length > 0) {
      await approvalService.bulkDelete(deleteIds)
    }
  }

  @action
  async getConfig(id: number) {
    const result = await approvalService.getConfig(id)
    this.detailData = result
  }

  @action
  async getAllConfig(params: any) {
    this.isLoading = true
    const result = await approvalService
      .getAllConfig(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }
  @action
  async getRejectReason(params: any) {
    this.isLoading = true
    this.rejectReason = await approvalService
      .getRejectReason(params)
      .finally(() => (this.isLoading = false))
  }
  // Approval flow
  @action
  async updateRequestStatus(body: any, files?: any[], initUniqueId?) {
    this.isLoading = true
    const result = await approvalService
      .updateRequestStatus(body)
      .finally(() => (this.isLoading = false))
    const { uniqueId } = result
    if (files && files.length && (uniqueId || initUniqueId)) {
      const filesBody = {
        moduleName: "RequestFlow",
        uniqueId: initUniqueId ?? uniqueId,
        descriptions: [...files].map((item) => item?.description),
      }

      await fileService.uploadDocumentWithModuleName(
        [...files].map((item) => item?.file),
        filesBody
      )
    }
  }

  // FOR CUSTOMER
  @action
  async getAllCustomerUpdateRequest(params: any) {
    this.isLoading = true
    const result = await approvalService
      .getAllCustomerUpdateRequest(params)
      .finally(() => (this.isLoading = false))
    this.tableUpdateRequestData = result
  }
  @action
  async getCustomerUpdateRequest(id: any) {
    this.isLoading = true
    const result = await approvalService
      .getCustomerUpdateRequest(id)
      .finally(() => (this.isLoading = false))
    this.detailUpdateRequestData = result
  }
}

export default ApprovalStore
