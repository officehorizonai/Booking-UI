import phaseCodeService from "@services/phaseCode/phaseCodeService"
import { action, makeAutoObservable, observable } from "mobx"

class PhaseCodeStore {
  @observable isLoading!: boolean
  @observable listDataGetAll!: any[]
  @observable listDataChildGetAll!: any[]
  @observable detailData!: any

  @observable listPhaseCodeChild!: any[]
  constructor() {
    makeAutoObservable(this)

    this.listDataGetAll = []
    this.listDataChildGetAll = []

    this.listPhaseCodeChild = []
  }

  @action
  async createOrUpdate(body: any) {
    this.isLoading = true
    const result = await phaseCodeService.createOrUpdate(body).finally(() => {
      this.isLoading = false
    })

    this.detailData = result
  }

  @action
  async get(id: number) {
    const result = await phaseCodeService.get(id)
    this.detailData = result
    return result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await phaseCodeService
      .getAll(params)
      .finally(() => (this.isLoading = false))

    this.listDataGetAll = result
  }

  @action
  async getAllChild(params: any) {
    this.isLoading = true
    const result = await phaseCodeService
      .getAllChild(params)
      .finally(() => (this.isLoading = false))

    this.listDataChildGetAll = result
  }

  @action
  async getListChild(params?: any) {
    this.isLoading = true
    const result = await phaseCodeService
      .getListChild(params)
      .finally(() => (this.isLoading = false))

    this.listPhaseCodeChild = result
  }

  @action
  async activateOrDeactivate(id: number, isActive) {
    await phaseCodeService.activateOrDeactivate(id, isActive)
  }
}

export default PhaseCodeStore
