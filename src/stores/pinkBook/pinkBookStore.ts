import type { PagedResultDto } from "@services/dto/pagedResultDto"
import pinkBookService from "@services/pinkBook/pinkBookService"
import { action, makeAutoObservable, observable } from "mobx"

class PinkBookStore {
  @observable isLoading!: boolean
  @observable detailData!: any
  @observable tableData!: PagedResultDto<any>

  @observable tableDataBatch!: PagedResultDto<any>
  @observable detailDataBatch!: any
  @observable isLoadingBatch!: boolean

  constructor() {
    makeAutoObservable(this)

    this.tableDataBatch = { items: [], totalCount: 0 }
    this.tableData = { items: [], totalCount: 0 }
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await pinkBookService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }

  // BATCH
  @action
  async createOrUpdateBatch(body: any) {
    if (!body.id) {
      const result = await pinkBookService.createBatch(body)
      this.detailDataBatch = result
      this.tableDataBatch.items.push(result)
    } else {
      const result = await pinkBookService.updateBatch(body)
      this.tableDataBatch.items = this.tableDataBatch.items.map((x) => {
        if (x.id === body.id) x = result
        return x
      })
    }
  }

  @action
  async newDetailBatch() {
    this.detailDataBatch = {
      id: 0,
    }
  }

  @action
  async deleteBatch(id: number) {
    await pinkBookService.deleteBatch(id)
  }
  @action
  async bulkDeleteBatch(id: number[]) {
    await pinkBookService.bulkDeleteBatch(id)
  }
  @action
  async getBatch(id: number) {
    const result = await pinkBookService.getBatch(id)
    this.detailDataBatch = result
  }

  @action
  async getAllBatch(params: any) {
    this.isLoadingBatch = true
    const result = await pinkBookService
      .getAllBatch(params)
      .finally(() => (this.isLoadingBatch = false))
    this.tableDataBatch = result
  }
}

export default PinkBookStore
