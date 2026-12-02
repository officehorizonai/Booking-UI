import { action, makeAutoObservable, observable } from "mobx"

import type { PagedResultDto } from "@services/dto/pagedResultDto"
import activityService from "@services/activity/activityService"
import { ActivityModuleEnum, CustomerActivityTypeEnum } from "@lib/enum"

class ActivityStore {
  @observable isLoading: boolean = false
  @observable editActivity!: any
  @observable tableData: PagedResultDto<any> = { items: [], totalCount: 0 }
  constructor() {
    makeAutoObservable(this)
    this.editActivity = {}
    this.tableData = { items: [], totalCount: 0 }
  }

  @action
  async createOrUpdate(body: any) {
    this.isLoading = true
    this.editActivity = await activityService
      .createOrUpdate(body)
      .finally(() => (this.isLoading = false))
  }

  @action
  async createActivity(
    type: CustomerActivityTypeEnum,
    module: ActivityModuleEnum,
    entityId: any
  ) {
    this.editActivity = {
      id: undefined,
      type,
      entityId: entityId,
      module,
    }
  }

  @action
  async delete(id: number) {
    await activityService.delete(id)
    this.tableData.items = this.tableData.items.filter((x) => x.id !== id)
  }

  @action
  async get(id: number) {
    const result = await activityService.get(id)
    this.editActivity = result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await activityService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }
}

export default ActivityStore
