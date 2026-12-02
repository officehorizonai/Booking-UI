import contractService from "@services/contract/contractService"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import { action, makeAutoObservable, observable } from "mobx"

class ContractStore {
  @observable isLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable tableDataForPinkBook!: PagedResultDto<any>
  @observable detailData!: any
  @observable auditLogData!: any
  @observable tableContractEvent!: PagedResultDto<any>
  @observable detailContractEvent!: any
  @observable paymentScheduleDetailData!: any
  @observable listBookingForContract!: any[]
  @observable listBookingForContractGroupProject!: any[]

  @observable unitUsePromation!: any

  constructor() {
    makeAutoObservable(this)
    this.isLoading = false
    this.tableData = { items: [], totalCount: 0 }
    this.tableContractEvent = { items: [], totalCount: 0 }
    this.tableDataForPinkBook = { items: [], totalCount: 0 }
    this.detailData = {}
    this.paymentScheduleDetailData = { paymentSchedules: [] }
    this.auditLogData = []
    this.listBookingForContract = []
    this.listBookingForContractGroupProject = []
    this.unitUsePromation = {}
  }

  @action
  async setUnitUsePromation(unit: any) {
    this.unitUsePromation = unit
  }

  @action
  async createOrUpdate(body: any) {
    this.isLoading = true
    if (!body.id) {
      const result = await contractService
        .create(body)
        .finally(() => (this.isLoading = false))
      this.detailData = result
      this.tableData.items.push(result)
    } else {
      const result = await contractService
        .update(body)
        .finally(() => (this.isLoading = false))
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
  async createContract(body: any) {
    this.isLoading = true
    const result = await contractService
      .create(body)
      .finally(() => (this.isLoading = false))
    this.detailData = result
  }

  @action
  async updateContract(body: any) {
    this.isLoading = true
    const result = await contractService
      .update(body)
      .finally(() => (this.isLoading = false))
    this.detailData = result
  }

  @action
  async active(id: number, isActive) {
    await contractService.active(id, isActive)
  }
  @action
  async bulkActive(id: number[]) {
    await contractService.bulkActive(id)
  }
  @action
  async get(id: number) {
    this.isLoading = true
    const result = await contractService
      .get(id)
      .finally(() => (this.isLoading = false))
    this.detailData = result
  }
  @action
  async emptyTable() {
    this.tableData = { items: [], totalCount: 0 }
  }
  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await contractService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }
  @action
  async getAllForPinkBook(params: any) {
    this.isLoading = true
    const result = await contractService
      .getAllForPinkBook(params)
      .finally(() => (this.isLoading = false))
    this.tableDataForPinkBook = result
  }
  @action
  async getAuditLog(id: any) {
    const result = await contractService.getAuditLog(id)

    this.auditLogData = result
  }
  @action
  async calculateContractValue(body) {
    const result = await contractService.calculateContractValue(body)

    return result
  }

  // CONTRACT PAYMENT SCHEDULE
  @action
  async getPaymentScheduleDetails(id: number) {
    const result = await contractService.getPaymentScheduleDetails(id)
    this.paymentScheduleDetailData = result
  }
  async createOrUpdateContractPaymentSchedule(body: any) {
    const result = await contractService.createOrUpdateContractPaymentSchedule(
      body
    )
    if (!body.id) {
      this.paymentScheduleDetailData.items.push(result)
    } else {
      this.paymentScheduleDetailData.items = this.tableData.items.map((x) => {
        if (x.id === body.id) x = result
        return x
      })
    }
  }

  @action
  async getListBookingForContract(params: any) {
    const result = await contractService.getListBookingForContract(params)
    this.listBookingForContract = result

    const grouped = Object.values(
      this.listBookingForContract
        .map((item) => ({
          ...item,
          id: item?.id,
          projectId: item?.unit?.projectId,
          projectName: item?.unit?.project?.projectName,
        }))
        .reduce((acc, item) => {
          if (!acc[item.projectId]) {
            acc[item.projectId] = {
              projectId: item.projectId,
              projectName: item.projectName,
              units: [],
            }
          }
          acc[item.projectId].units.push(item)
          return acc
        }, {})
    )
    this.listBookingForContractGroupProject = grouped
  }
}

export default ContractStore
