import type { PagedResultDto } from "@services/dto/pagedResultDto"
import saleEventService from "@services/saleEvent/saleEventService"
import { action, makeAutoObservable, observable } from "mobx"

class SaleEventStore {
  @observable isLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable detailData!: any
  @observable auditLogData!: any

  constructor() {
    makeAutoObservable(this)

    this.tableData = { items: [], totalCount: 0 }
    this.detailData = {}
    this.auditLogData = []
  }

  @action
  async createOrUpdate(body: any) {
    if (!body.id) {
      const result = await saleEventService.create(body)
      this.detailData = result
      this.tableData.items.push(result)
    } else {
      const result = await saleEventService.update(body)
      this.tableData.items = this.tableData.items.map((x) => {
        if (x.id === body.id) x = result
        return x
      })
    }
  }

  @action
  async newDetail() {
    this.detailData = {
      id: 0,
    }
  }

  @action
  async active(id: number, isActive) {
    await saleEventService.active(id, isActive)
  }
  @action
  async bulkActive(id: number[]) {
    await saleEventService.bulkActive(id)
  }
  @action
  async get(id: number) {
    const result = await saleEventService.get(id)
    this.detailData = result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await saleEventService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }
  @action
  async getAuditLog(id: any) {
    const result = await saleEventService.getAuditLog(id)

    this.auditLogData = result
  }
}

export default SaleEventStore
