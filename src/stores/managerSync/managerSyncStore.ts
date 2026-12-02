import type { PagedResultDto } from "@services/dto/pagedResultDto"
import managerSyncService from "@services/managerSync/managerSyncService"
import { action, makeAutoObservable, observable } from "mobx"

class ManagerSyncStore {
  @observable isLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable allMailSentLog!: any

  constructor() {
    makeAutoObservable(this)

    this.tableData = { items: [], totalCount: 0 }
  }

  @action
  async getAllSyncingLogs(params: any) {
    this.isLoading = true
    const result = await managerSyncService
      .getAllSyncingLogs(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }

  @action
  async retrySync(params: any) {
    this.isLoading = true
    await managerSyncService
      .retrySync(params)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getAllEmailSentLog(params: any) {
    this.isLoading = true
    const result = await managerSyncService
      .getAllEmailSentLog(params)
      .finally(() => (this.isLoading = false))

    this.allMailSentLog = result
  }

  @action
  async resendMail(params: any) {
    this.isLoading = true
    await managerSyncService
      .resendMail(params)
      .finally(() => (this.isLoading = false))
  }
}

export default ManagerSyncStore
