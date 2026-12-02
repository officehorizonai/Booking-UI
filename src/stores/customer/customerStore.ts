import { moduleNames } from "@lib/appconst"
import fileService from "@services/common/fileService"
import customerService from "@services/customer/customerService"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import { action, makeAutoObservable, observable } from "mobx"

class CustomerStore {
  @observable isLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable detailData!: any

  constructor() {
    makeAutoObservable(this)

    this.tableData = { items: [], totalCount: 0 }
  }

  @action
  async createOrUpdate(body: any, files?: any) {
    if (!body.id) {
      const result = await customerService.create(body)

      const { uniqueId } = result
      if (files && files.length && uniqueId) {
        files.forEach(async (file) => {
          if (file.originFileObj !== undefined) {
            const fileUpload = file.originFileObj
            await fileService.upload(
              moduleNames.customerAvatar,
              uniqueId,
              fileUpload
            )
          }
        })
        this.isLoading = false
      }
      this.detailData = result
      this.tableData.items.push(result)
    } else {
      const result = await customerService.update(body)

      const { uniqueId } = result
      if (files && files.length && uniqueId) {
        files.forEach(async (file) => {
          if (file.originFileObj !== undefined) {
            const fileUpload = file.originFileObj
            await fileService.upload(
              moduleNames.customerAvatar,
              uniqueId,
              fileUpload
            )
          }
        })
        this.isLoading = false
      }
      this.tableData.items = this.tableData.items.map((x) => {
        if (x.id === body.id) x = result
        return x
      })
    }
  }

  @action
  async newCustomer() {
    this.detailData = {
      id: 0,
    }
  }

  @action
  async activateOrDeactivate(id: number, isActive) {
    await customerService.activateOrDeactivate(id, isActive)
  }
  @action
  async bulkActive(id: number[]) {
    await customerService.bulkActive(id)
  }
  @action
  async get(id: any, isViewFull: boolean = false) {
    const result = await customerService.get(id, isViewFull)
    this.detailData = result
    return result
  }
  @action
  async getForMerge(id: number) {
    const result = await customerService.getForMerge(id)
    return result
  }
  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await customerService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }
  @action
  async mergeCustomer(params: any) {
    this.isLoading = true
    await customerService
      .mergeCustomer(params)
      .finally(() => (this.isLoading = false))
  }
}

export default CustomerStore
