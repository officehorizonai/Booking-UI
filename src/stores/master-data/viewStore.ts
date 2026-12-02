import viewService from "@services/master-data/viewService"
import { action, makeAutoObservable, observable } from "mobx"

class ViewStore {
  @observable isLoading!: boolean
  @observable listData!: any

  constructor() {
    makeAutoObservable(this)
    this.listData = []
  }

  @action
  async createOrUpdate(body: any) {
    this.isLoading = true
    await viewService
      .createOrUpdate(body)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getList(params: any) {
    this.isLoading = true
    const result = await viewService
      .getList(params)
      .finally(() => (this.isLoading = false))
    this.listData = result
  }
  @action
  async active(id: number, isActive) {
    this.isLoading = true
    await viewService
      .activate(id, isActive)
      .finally(() => (this.isLoading = false))
  }
}

export default ViewStore
