import quotationService from "@services/quotation/quotationService"
import { action, makeAutoObservable, observable } from "mobx"

class QuotationStore {
  @observable isLoading!: boolean
  @observable quotationData!: any
  @observable paymentCases!: any[]
  @observable schedulesData!: any
  @observable bankSupports!: any[]

  constructor() {
    makeAutoObservable(this)
    this.quotationData = undefined
    this.paymentCases = []
    this.schedulesData = undefined
    this.bankSupports = []
  }

  @action
  async calculatePromotions(body: any) {
    this.isLoading = true
    const result = await quotationService
      .calculatePromotions(body)
      .finally(() => (this.isLoading = false))
    this.quotationData = result
    return result
  }

  @action
  async getPaymentCases(params: any) {
    this.isLoading = true
    const result = await quotationService
      .getPaymentCases(params)
      .finally(() => (this.isLoading = false))
    this.paymentCases = result ?? []
    return result
  }

  @action
  async calculateSchedules(body: any) {
    this.isLoading = true
    const result = await quotationService
      .calculateSchedules(body)
      .finally(() => (this.isLoading = false))
    this.schedulesData = result
    return result
  }

  @action
  async getBankSupports(params: any) {
    this.isLoading = true
    const result = await quotationService
      .getBankSupports(params)
      .finally(() => (this.isLoading = false))
    this.bankSupports = result ?? []
    return result
  }

  @action
  resetQuotation() {
    this.quotationData = undefined
    this.schedulesData = undefined
    this.paymentCases = []
    this.bankSupports = []
  }
}

export default QuotationStore
