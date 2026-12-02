import fileService from "@services/common/fileService"
import contractEventService from "@services/contract/contractEventService"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import { action, makeAutoObservable, observable } from "mobx"

class ContractEventStore {
  @observable isLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable detailData!: any

  constructor() {
    makeAutoObservable(this)

    this.tableData = { items: [], totalCount: 0 }
    this.detailData = {}
  }

  @action
  async get(id: number) {
    this.isLoading = true
    const result = await contractEventService
      .get(id)
      .finally(() => (this.isLoading = false))
    this.detailData = result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await contractEventService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }

  // CONTRACT EVENT
  @action
  async initData() {
    this.detailData = {}
  }
  async createOrUpdate(body: any, files?: any[]) {
    this.isLoading = true
    const result = await contractEventService.createOrUpdate(body)
    const { uniqueId } = result
    if (files && files.length && uniqueId) {
      const filesBody = {
        moduleName: "ContractEvent",
        uniqueId: uniqueId,
        descriptions: [...files].map((item) => item?.description),
      }

      await fileService.uploadDocumentWithModuleName(
        [...files].map((item) => item?.file),
        filesBody
      )
    }
    this.isLoading = false
  }
}

export default ContractEventStore
