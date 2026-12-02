import type { PagedResultDto } from "@services/dto/pagedResultDto"
import pricingApprovalService from "@services/pricingApproval/pricingApprovalService"
import { action, makeAutoObservable, observable } from "mobx"

class PricingApprovalStore {
  @observable isLoading!: boolean
  @observable detailData!: any
  @observable detailOverviewData!: any
  @observable tableData!: PagedResultDto<any>

  constructor() {
    makeAutoObservable(this)

    this.tableData = { items: [], totalCount: 0 }
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await pricingApprovalService
      .getAll(params)
      .finally(() => (this.isLoading = false))

    this.tableData = result
  }
  @action
  async initDetail() {
    this.detailData = {
      id: undefined,
    }
  }
  @action
  async get(params: any) {
    this.isLoading = true
    const result = await pricingApprovalService
      .get(params)
      .finally(() => (this.isLoading = false))
    this.detailData = result
  }

  @action
  async createOrUpdate(body: any) {
    const result = await pricingApprovalService.createOrUpdate(body)
    if (!body.id) {
      this.tableData.items.push(result)
    } else {
      this.tableData.items = this.tableData.items.map((x) => {
        if (x.id === body.id) x = result
        return x
      })
    }
  }

  @action
  async active(id: number) {
    await pricingApprovalService.active(id)
  }
  @action
  async bulkActive(ids: number[]) {
    await pricingApprovalService.bulkActive(ids)
  }
  @action
  async getOverview(id: number, body?: any) {
    this.isLoading = true
    const result = await pricingApprovalService
      .getOverview(id, body ?? [])
      .finally(() => (this.isLoading = false))
    this.detailOverviewData = result
  }
}

export default PricingApprovalStore
