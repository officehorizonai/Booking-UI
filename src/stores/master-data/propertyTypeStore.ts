import propertyTypeService from "@services/master-data/propertyTypeService"
import { action, makeAutoObservable, observable } from "mobx"

class PropertyTypeStore {
  @observable isLoading!: boolean
  @observable listData!: any

  constructor() {
    makeAutoObservable(this)
    this.listData = []
  }

  @action
  async createOrUpdate(body: any) {
    this.isLoading = true
    await propertyTypeService
      .createOrUpdate(body)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getList(params: any) {
    this.isLoading = true
    const result = await propertyTypeService
      .getList(params)
      .finally(() => (this.isLoading = false))
    this.listData = result
  }
  @action
  async active(id: number, isActive) {
    this.isLoading = true
    await propertyTypeService
      .activate(id, isActive)
      .finally(() => (this.isLoading = false))
  }
}

export default PropertyTypeStore
