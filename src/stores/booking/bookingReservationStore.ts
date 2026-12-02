import bookingReservationService from "@services/booking/bookingReservationService"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import { action, makeAutoObservable, observable } from "mobx"

class BookingReservationStore {
  @observable isLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable detailData!: any
  @observable overViewData!: any

  constructor() {
    makeAutoObservable(this)

    this.tableData = { items: [], totalCount: 0 }
    this.overViewData = {}
  }

  @action
  async createOrUpdate(body: any) {
    this.isLoading = true
    const result = await bookingReservationService
      .createOrUpdate(body)
      .finally(() => (this.isLoading = false))
    this.detailData = result
  }

  @action
  async newBooking() {
    this.detailData = {
      id: 0,
    }
  }

  @action
  async get(id: number) {
    this.isLoading = true
    const result = await bookingReservationService
      .get(id)
      .finally(() => (this.isLoading = false))
    this.detailData = result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await bookingReservationService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }
  @action
  async getOverview(params: any) {
    const result = await bookingReservationService.getOverview(params)

    this.overViewData = result
  }
  @action
  async updateStatus(body: any) {
    this.isLoading = true
    await bookingReservationService
      .updateStatus(body)
      .finally(() => (this.isLoading = false))
  }
}

export default BookingReservationStore
