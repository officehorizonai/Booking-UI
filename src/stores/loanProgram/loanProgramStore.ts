import type { PagedResultDto } from "@services/dto/pagedResultDto"
import { action, makeAutoObservable, observable } from "mobx"
import loanProgramService from "@services/loanProgram/loanProgramService"

class LoanProgramStore {
  @observable isLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable detailData!: any
  @observable listPrograms!: any[]
  @observable listProgramsForAdmin!: any[]

  constructor() {
    makeAutoObservable(this)

    this.tableData = { items: [], totalCount: 0 }
    this.detailData = {}
    this.listPrograms = []
    this.listProgramsForAdmin = []
  }

  @action
  async createOrUpdate(body: any) {
    await loanProgramService.createOrUpdate(body)
  }

  @action
  async active(id: number, isActive) {
    await loanProgramService.active(id, isActive)
  }

  @action
  async get(id: number) {
    this.isLoading = true
    const result = await loanProgramService
      .get(id)
      .finally(() => (this.isLoading = false))
    this.detailData = result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await loanProgramService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }
  @action
  async getList() {
    this.isLoading = true
    const result = await loanProgramService
      .getList()
      .finally(() => (this.isLoading = false))
    this.listPrograms = result
  }

  @action
  async getListForAdmin(params: any) {
    this.isLoading = true
    const result = await loanProgramService
      .getListForAdmin(params)
      .finally(() => (this.isLoading = false))
    this.listProgramsForAdmin = result
  }
}

export default LoanProgramStore
