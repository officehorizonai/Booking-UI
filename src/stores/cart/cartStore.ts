import { CartDetailModel } from "@models/cart/cartDetailModel"
import cartService from "@services/cart/cartService"
import { action, makeAutoObservable, observable } from "mobx"
import type { PagedResultDto } from "../../services/dto/pagedResultDto"

class CartStore {
  @observable isLoading!: boolean
  @observable carts!: PagedResultDto<any>
  @observable cartDetail!: CartDetailModel
  @observable cartConfig!: any
  @observable productsInCard!: any
  @observable listBrokerage!: any
  @observable agenciesMaster!: PagedResultDto<any>
  @observable auditLogData!: any
  @observable cartOverview!: any
  @observable productInCardOverview!: any
  @observable listUserByAgencyId!: PagedResultDto<any>
  @observable isLoadingSyncBegin!: boolean
  @observable isLoadingSyncEnd!: boolean

  constructor() {
    makeAutoObservable(this)
    this.carts = { items: [], totalCount: 0 }
    this.productsInCard = { items: [], totalCount: 0 }
    this.listBrokerage = { items: [], totalCount: 0 }
    this.agenciesMaster = { items: [], totalCount: 0 }
    this.auditLogData = []
    this.cartOverview = {}
    this.productInCardOverview = {}
  }

  @action
  async create(body: any) {
    this.isLoading = true
    const result = await cartService
      .create(body)
      .finally(() => (this.isLoading = false))
    this.cartDetail = result
  }

  @action
  async update(body: any) {
    this.isLoading = true
    await cartService.update(body).finally(() => (this.isLoading = false))
  }

  @action
  async updateConfiguration(body: any) {
    this.isLoading = true
    await cartService
      .updateConfiguration(body)
      .finally(() => (this.isLoading = false))
  }

  @action
  async get(id: number) {
    this.isLoading = true
    const result = await cartService
      .get(id)
      .finally(() => (this.isLoading = false))
    this.cartDetail = result
  }

  @action
  async getCartConfig(id: number) {
    this.isLoading = true
    const result = await cartService
      .getCartConfig(id)
      .finally(() => (this.isLoading = false))
    this.cartConfig = result
  }

  async getOverview(id: number) {
    const result = await cartService.getOverview(id)
    this.cartOverview = result
  }

  async getOverviewProductInCard(id: number) {
    const result = await cartService.getOverviewProductInCard(id)
    this.productInCardOverview = result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await cartService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.carts = result
    return result
  }

  @action
  async getAllProductInCard(params: any) {
    this.isLoading = true
    const result = await cartService
      .getAllProductInCard(params)
      .finally(() => (this.isLoading = false))
    this.productsInCard = result
    return result
  }

  @action
  async getAlllistBrokerage(params: any) {
    this.isLoading = true
    const result = await cartService
      .getAlllistBrokerage(params)
      .finally(() => (this.isLoading = false))
    this.listBrokerage = result
    return result
  }

  @action
  async deActive(body: any) {
    this.isLoading = true
    await cartService.deActive(body).finally(() => (this.isLoading = false))
  }

  @action
  async getAllAgencyMasterByCart(params: any) {
    this.isLoading = true
    const result = await cartService
      .getAllAgencyMasterByCart(params)
      .finally(() => (this.isLoading = false))
    this.agenciesMaster = result
    return result
  }

  @action
  async assignAgencyMaster(body: any) {
    this.isLoading = true
    const result = await cartService
      .assignAgencyMaster(body)
      .finally(() => (this.isLoading = false))
    this.cartDetail = result
  }

  @action
  async changeDefaultLivingAgencyMaster(body: any) {
    this.isLoading = true
    await cartService
      .changeDefaultLivingAgencyMaster(body)
      .finally(() => (this.isLoading = false))
  }

  @action
  async assignProducts(body: any) {
    this.isLoading = true
    await cartService
      .assignProducts(body)
      .finally(() => (this.isLoading = false))
  }
  @action
  async getAuditLog(id: any) {
    const result = await cartService.getAuditLog(id)

    this.auditLogData = result
  }

  @action
  async exportCart(params: any, payload: any) {
    this.isLoading = true
    await cartService
      .exportCart(params, payload)
      .finally(() => (this.isLoading = false))
  }

  @action
  async exportProductInCart(params: any, payload: any) {
    this.isLoading = true
    await cartService
      .exportProductInCart(params, payload)
      .finally(() => (this.isLoading = false))
  }

  @action
  async removeUnit(body) {
    this.isLoading = true
    await cartService.removeUnit(body).finally(() => (this.isLoading = false))
  }

  @action
  async getUserByAgencyId(params: any) {
    this.isLoading = true
    const result = await cartService
      .getUserByAgencyId(params)
      .finally(() => (this.isLoading = false))
    this.listUserByAgencyId = result
    return result
  }

  @action
  async getListUserByAgencyId(agencyMasterId: number) {
    const result = await cartService.getListUserByAgencyId({ agencyMasterId })
    return result
  }

  @action
  async updateAgencyViewSetting(body: any) {
    this.isLoading = true
    await cartService
      .updateAgencyViewSetting(body)
      .finally(() => (this.isLoading = false))
  }

  @action
  async startUpdateHouseUnitStatusCartBegin(body: any) {
    this.isLoadingSyncBegin = true
    await cartService
      .startUpdateHouseUnitStatusCartBegin(body)
      .finally(() => (this.isLoadingSyncBegin = false))
  }

  @action
  async startUpdateHouseUnitStatusCartEnd(body: any) {
    this.isLoadingSyncEnd = true
    await cartService
      .startUpdateHouseUnitStatusCartEnd(body)
      .finally(() => (this.isLoadingSyncEnd = false))
  }

  @action
  async singleUpdateHouseUnitStatusCart(body: any) {
    this.isLoadingSyncEnd = true
    await cartService
      .singleUpdateHouseUnitStatusCart(body)
      .finally(() => (this.isLoadingSyncEnd = false))
  }
}

export default CartStore
