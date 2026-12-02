import { BookingReportTypeEnum } from "@lib/enum"
import reportService from "@services/report/reportService"
import { action, makeAutoObservable, observable } from "mobx"

class ReportStore {
  // Booking Report
  @observable dataBookingByDate!: any
  @observable loadingBookingDate!: boolean
  @observable dataBookingByWeek!: any
  @observable loadingBookingWeek!: boolean
  @observable dataBookingByMonth!: any
  @observable loadingBookingMonth!: boolean

  constructor() {
    makeAutoObservable(this)
    this.dataBookingByDate = { allAgencyMasters: [], dat: [] }
    this.dataBookingByWeek = { allAgencyMasters: [], data: [] }
    this.dataBookingByMonth = { allAgencyMasters: [], data: [] }
    this.loadingBookingDate = false
    this.loadingBookingWeek = false
    this.loadingBookingMonth = false
  }
  @action
  getReportByDate = async (params) => {
    this.loadingBookingDate = true
    this.dataBookingByDate = await reportService
      .getReport({
        ...params,
        type: BookingReportTypeEnum.Day,
      })
      .finally(() => (this.loadingBookingDate = false))
  }
  @action
  getReportByWeek = async (params) => {
    this.loadingBookingWeek = true
    this.dataBookingByWeek = await reportService
      .getReport({ ...params, type: BookingReportTypeEnum.Week })
      .finally(() => (this.loadingBookingWeek = false))
  }
  @action
  getReportByMonth = async (params) => {
    this.loadingBookingMonth = true
    this.dataBookingByMonth = await reportService
      .getReport({ ...params, type: BookingReportTypeEnum.Month })
      .finally(() => (this.loadingBookingMonth = false))
  }
}

export default ReportStore
