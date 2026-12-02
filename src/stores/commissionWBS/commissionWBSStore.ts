import { action, makeAutoObservable, observable } from "mobx"

import commissionWBSService from "@services/commissionWBS/commissionWBSService"

class CommissionWBSStore {
  @observable isLoading!: boolean
  @observable tableData!: any[]
  @observable detailData!: any

  constructor() {
    makeAutoObservable(this)

    this.tableData = []
    this.detailData = {}
  }

  @action
  async createOrUpdate(body: any) {
    this.isLoading = true
    try {
      const result = body?.id
        ? await commissionWBSService.update(body)
        : await commissionWBSService.create(body)

      if (!result) return result

      this.detailData = result
      if (!body?.id) {
        this.tableData = [result, ...(this.tableData || [])]
      } else {
        this.tableData = (this.tableData || []).map((x) =>
          x.id === body.id ? result : x
        )
      }

      return result
    } finally {
      this.isLoading = false
    }
  }

  @action
  async delete(id: number) {
    await commissionWBSService.delete(id)
    this.tableData = (this.tableData || []).filter((x) => x.id !== id)
  }

  @action
  async get(id: number) {
    const result = await commissionWBSService.get(id)
    this.detailData = result
    return result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await commissionWBSService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
    return result
  }

  @action
  async newDetail() {
    this.detailData = {
      id: 0,
    }
  }
}

export default CommissionWBSStore
