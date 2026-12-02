import paymentMasterService from "@services/master-data/paymentMasterService"
import { action, makeAutoObservable, observable } from "mobx"

class PaymentMasterStore {
  @observable isLoading!: boolean
  @observable listDataPhase!: any
  @observable listDataPeriod!: any

  constructor() {
    makeAutoObservable(this)
    this.listDataPhase = []
    this.listDataPeriod = []
  }

  @action
  async createOrUpdatePhase(body: any) {
    await paymentMasterService.createOrUpdatePhase(body)
  }
  @action
  async activatePhase(id: number, isActive) {
    await paymentMasterService.activatePhase(id, isActive)
  }
  @action
  async getListPhase(params: any) {
    this.isLoading = true
    const result = await paymentMasterService
      .getListPhase(params)
      .finally(() => (this.isLoading = false))
    this.listDataPhase = result
  }

  // period
  @action
  async createOrUpdatePeriod(body: any) {
    await paymentMasterService.createOrUpdatePeriod(body)
  }
  @action
  async activatePeriod(id: number, isActive) {
    await paymentMasterService.activatePeriod(id, isActive)
  }
  @action
  async getListPeriod(params: any) {
    this.isLoading = true
    const result = await paymentMasterService
      .getListPeriod(params)
      .finally(() => (this.isLoading = false))
    this.listDataPeriod = result
  }
}

export default PaymentMasterStore
