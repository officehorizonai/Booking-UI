import bookingService from "@services/booking/bookingService"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import { action, makeAutoObservable, observable } from "mobx"

class BookingStore {
  @observable isLoading!: boolean
  @observable detailLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable detailData!: any
  @observable overviewData!: any
  @observable auditLogData!: any
  @observable listBookingHistories!: any
  @observable listFloors!: any
  @observable listStackingPlan!: any
  @observable landSoftData!: any
  @observable historyPrintData!: any
  @observable fileBookingPrintAfterUpload!: any
  @observable voucherInfo!: any
  constructor() {
    makeAutoObservable(this)
    this.tableData = { items: [], totalCount: 0 }
    this.auditLogData = []
    this.listBookingHistories = []
    this.listFloors = []
    this.listStackingPlan = []
    this.overviewData = {}
    this.landSoftData = {}
    this.historyPrintData = { items: [], totalCount: 0 }
    this.fileBookingPrintAfterUpload = undefined
    this.voucherInfo = {}
  }

  @action
  async createOrUpdate(body: any) {
    this.isLoading = true
    if (!body.id) {
      const result = await bookingService
        .create(body)
        .finally(() => (this.isLoading = false))
      if (result?.success === false) {
        return result
      }
      this.detailData = result
      this.tableData.items.push(result)
      return result
    } else {
      const result = await bookingService
        .update(body)
        .finally(() => (this.isLoading = false))
      this.tableData.items = this.tableData.items.map((x) => {
        if (x.id === body.id) x = result
        return x
      })
      return result
    }
  }

  @action
  async newBooking() {
    this.detailData = {
      id: 0,
    }
  }

  @action
  async activateOrDeactivate(id: number, isActive) {
    this.isLoading = true
    await bookingService
      .activateOrDeactivate(id, isActive)
      .finally(() => (this.isLoading = false))
  }
  @action
  async bulkActive(id: number[]) {
    await bookingService.bulkActive(id)
  }
  @action
  async get(id: number, isViewFull?: boolean) {
    this.detailLoading = true
    const result = await bookingService
      .get(id, isViewFull)
      .finally(() => (this.detailLoading = false))
    this.detailData = result
  }
  @action
  async getBookingIdByUniqueId(uniqueId: any) {
    const result = await bookingService.getBookingIdByUniqueId(uniqueId)

    return result
  }
  @action
  async getOverview() {
    const result = await bookingService.getOverview()
    this.overviewData = result
  }
  @action
  async emptyTable() {
    this.tableData = { items: [], totalCount: 0 }
  }
  @action
  async updateTableData(data) {
    this.tableData = data
  }

  @action
  async getAll(params: any) {
    this.isLoading = params?.loading ?? true
    const result = await bookingService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }
  @action
  async getAuditLog(id: any) {
    const result = await bookingService.getAuditLog(id)

    this.auditLogData = result
  }
  @action
  async getListBookingHistories(id: any) {
    const result = await bookingService.getListBookingHistories(id)

    this.listBookingHistories = result
    return result
  }
  // Change unit

  @action
  async updateUnitForBooking(body: any) {
    this.detailLoading = true
    await bookingService
      .updateUnitForBooking(body)
      .finally(() => (this.detailLoading = false))
  }

  // Booking status
  @action
  async updateBookingStatus(body: any) {
    this.detailLoading = true
    await bookingService
      .updateBookingStatus(body)
      .finally(() => (this.detailLoading = false))
  }

  // floor map

  @action
  async getListBookingForInqueue(params: any) {
    this.isLoading = true
    const result = await bookingService
      .getListBookingForInqueue(params)
      .finally(() => (this.isLoading = false))

    this.listFloors = result?.floors
  }
  @action
  async getListStackingPlanByTower(params: any) {
    this.isLoading = true
    const result = await bookingService
      .getListStackingPlanByTower(params)
      .finally(() => (this.isLoading = false))

    this.listStackingPlan = result?.floors
  }
  @action
  async getUnitDetail(params: any) {
    this.detailLoading = true
    const result = await bookingService
      .getUnitDetail(params)
      .finally(() => (this.detailLoading = false))
    return result
  }

  @action
  async changePriorityBooking(body: any) {
    this.detailLoading = true
    await bookingService
      .changePriorityBooking(body)
      .finally(() => (this.detailLoading = false))
  }
  // NLG sync booking
  @action
  async emptylLandSoftData() {
    this.landSoftData = {}
  }
  @action
  async getLandSoftByBookingId(bookingId: any) {
    this.detailLoading = true
    const result = await bookingService
      .getLandSoftByBookingId(bookingId)
      .finally(() => (this.detailLoading = false))

    this.landSoftData = result
  }
  @action
  async startSync(body: any) {
    await bookingService.startSync(body)
  }

  @action
  async getAllBookingPrinting(params: any) {
    this.isLoading = true
    const result = await bookingService
      .getAllBookingPrinting(params)
      .finally(() => (this.isLoading = false))
    this.historyPrintData = result
  }

  @action
  async printAndUpload(params: any) {
    this.isLoading = true
    const result = await bookingService
      .printAndUpload(params)
      .finally(() => (this.isLoading = false))
    this.fileBookingPrintAfterUpload = result
  }

  @action
  async getVoucherInfo(params: any) {
    this.isLoading = true
    const result = await bookingService.GetVoucherInfo(params)
      .finally(() => (this.isLoading = false))
    this.voucherInfo = result
    return result
  }

  @action
  async validateVoucherWithIdentityInformation(body: any) {
    this.isLoading = true
    const result = await bookingService
      .ValidateVoucherWithIdentityInformation(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async manualReservePromotionForBooking(id: number) {
    this.detailLoading = true
    const result = await bookingService
      .manualReservePromotionForBooking(id)
      .finally(() => (this.detailLoading = false))

    return result
  }
}

export default BookingStore
