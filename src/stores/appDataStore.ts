import { action, makeAutoObservable, observable } from "mobx"
import DEFAULT_CURRENCY, { moduleIds } from "@lib/appconst"
import groupBy from "lodash/groupBy"
import appDataService from "@services/appDataService"
import { OtherTypeModel } from "@models/category"
import AppConsts from "@lib/appconst"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import projectService from "@services/projects/projectService"
import unitTypeService from "@services/master-data/unitTypeService"
import viewService from "@services/master-data/viewService"
import customerSourceService from "@services/master-data/customerSourceService"
import systemConfigurationService from "@services/system/systemConfigurationService"
const { taskStatusForNew } = AppConsts
class AppDataStore {
  @observable isLoading!: boolean
  @observable countries!: any
  @observable nationality!: any
  @observable linkDashboard!: any
  @observable countryFull!: any
  @observable departments!: any
  @observable leadSources!: any
  @observable industries!: any
  @observable industriesLv1!: any
  @observable industriesLv2!: any
  @observable clientTypes!: any
  @observable otherTypes!: OtherTypeModel
  @observable opportunityCategories!: any
  @observable opportunityStatus!: any
  @observable opportunityStages!: any
  @observable advisoryStages!: any
  @observable commercialStages!: any
  @observable advisoryDealStatus!: any
  @observable commercialDealStatus!: any
  @observable unitCategories!: any
  @observable unitTypes!: any
  @observable unitTypeChilds!: any
  @observable unitStatus!: any
  @observable unitStatusOtherVacant!: any
  @observable leadSource!: any
  @observable documentTypes!: any
  @observable depositRefundTypes!: any
  @observable amendmentType!: any[]

  @observable dealStages!: any
  @observable paymentStatus!: any
  @observable requestTypes!: any
  @observable positionLevels!: any
  @observable assetClass!: any
  @observable instructions!: any
  @observable exchangeRates!: any
  @observable facilityRequiredOption!: any
  @observable requiredAreaOption!: any
  @observable expctedLeasingPeriodOption!: any
  @observable requiredWorkerOption!: any
  @observable requiredPowerOption!: any
  @observable wasteOption!: any
  @observable capabilityOption!: any
  @observable utilityOption!: any
  @observable stateOption!: any
  @observable closingOption!: any
  @observable closingReasonOption!: any
  @observable statusOption!: any
  @observable facilityTypeOption!: any

  @observable leaseAgreementStatus!: any
  @observable depositsStatus!: any
  @observable laStage!: any

  @observable taskStatus!: any
  @observable taskStatusForBoardView!: any

  // Project
  @observable propertyTypes!: any
  @observable facilities!: any
  @observable grades!: any

  @observable transportations!: any
  @observable clients: any[] = []
  @observable contacts: any[] = []
  @observable inquiryTypes: any[] = []
  @observable inquirySources: any[] = []
  @observable inquiryStatus: any[] = []
  @observable inquirySubStage: any[] = []
  @observable inquirySubStageByStage: any[] = []
  @observable provinceOption: any[] = []
  @observable unitServiceTypes: any[] = []
  // CRM
  @observable sources!: any[]
  @observable potentialChannel!: any[]
  @observable carts!: any[]
  @observable listPrintTemplate: any = []
  // Master data
  @observable townships: any = []
  @observable projects: any = []
  @observable towers: any = []
  @observable towersHasfilter: any = []
  @observable floors: any = []
  @observable projectFacilities: any = []
  @observable unitFacilities: any = []
  @observable unitDesigns: any = []
  @observable listEmployee: any = []

  @observable listCartTemplateSms: any = []
  @observable listCartTemplateEmail: any = []
  @observable agencyMasters: any = []
  @observable listBookingStatus: any = []

  // Unit
  @observable facing: any = []
  @observable view: any = []

  //contract
  @observable listContractType: any = []
  @observable listPaymentProgress: any = []

  //  config work day
  @observable listWorkDay: any = []
  @observable dataTableHoliday!: PagedResultDto<any>

  constructor() {
    makeAutoObservable(this)
    // this.getDepartments({});
    this.carts = []
    this.dataTableHoliday = { items: [], totalCount: 0 }
    this.otherTypes = new OtherTypeModel()
  }
  @action getInquirySourceAndStatus = async () => {
    const res = await appDataService.getInquirySourceAndStatus()
    this.inquiryStatus = res.filter((item) => item.code === "InquiryStatus")
    this.inquirySubStage = res.filter((item) => item.code === "InquiryStage")
  }

  @action getInquirySubStage = async (id) => {
    this.inquirySubStageByStage = this.inquirySubStage.filter(
      (item) => item.parentId === id
    )
  }
  @action getInquirySource = async () => {
    this.inquirySources = await appDataService.getInquirySource()
  }
  @action getUnitServiceType = async () => {
    this.unitServiceTypes = await appDataService.getUnitServiceType()
  }
  @action getInquiryTypes = async (keyword) => {
    const res = await appDataService.getInquiryTypes(keyword)
    this.inquiryTypes = res.filter((item) => item.code === "ListingType")
  }
  @action getClients = async (keyword) => {
    this.clients = await appDataService.getClients(keyword)
  }
  @action getContacts = async (keyword) => {
    this.contacts = await appDataService.getContacts(keyword)
  }

  @action
  async getLinkDashboard() {
    this.linkDashboard = await appDataService.getLinkDashboard()
  }

  @action
  async getCountries(params) {
    const res = await appDataService.getCountries(params)

    this.countries = (res || []).map((item) => {
      item.phoneCodeName = `${item.countryCode} (+${item.phoneCode})`
      item.name = item.countryName
      item.label = item.countryName
      item.value = item.id
      item.isLeaf = false // for Cascader
      return item
    })
    this.nationality = (res || []).map((item) => {
      item.phoneCodeName = `${item.countryCode} (+${item.phoneCode})`
      item.name = item.nationalityName
      item.label = item.nationalityName
      item.value = item.id
      item.isLeaf = false // for Cascader
      return item
    })
  }

  @action
  async getDepartments(params) {
    this.departments = await appDataService.getDepartments(params)
  }

  @action
  async getIndustries(params) {
    this.industries = await appDataService.getIndustries(params)

    this.industriesLv1 = (this.industries || []).filter(
      (item) => item.typeCode === "level1"
    )
    this.industriesLv2 = (this.industries || []).filter(
      (item) => item.typeCode === "level2"
    )
  }

  @action
  async getOtherTypes(params) {
    const data = await appDataService.getOtherTypes(params)
    const groupData = groupBy(data, "typeCode")
    this.otherTypes = OtherTypeModel.assign({
      requestTypes: groupData.RequestType,
      phoneTypes: groupData.PhoneType,
      contactTypes: groupData.ContactType,
      requestStatus: groupData.RequestStatus,
      requestSource: groupData.RequestSource,
      requestGrade: groupData.RequestGrade,
      requirementType: groupData.RequirementType,
    })
  }

  @action
  async getDocumentType(params) {
    const res = await appDataService.getDocumentType(params)
    const rel = res.filter((item) => item.id !== 8)
    this.documentTypes = rel.map((item) => {
      return { id: item?.id, value: item?.id, label: item?.name }
    })
  }
  @action
  async getAssetClass(params) {
    this.assetClass = await appDataService.getAssetClass(params)
  }

  @action
  async getInstructions(params) {
    this.instructions = await appDataService.getInstructions(params)
  }

  @action
  async getOpportunityCategories(params) {
    this.opportunityCategories = await appDataService.getOpportunityCategories(
      params
    )
    this.opportunityStages = (this.opportunityCategories || []).filter(
      (item) => item.typeCode === "OpportunityStage"
    )
    this.opportunityStatus = (this.opportunityCategories || []).filter(
      (item) => item.typeCode === "OpportunityStatus"
    )
    this.paymentStatus = (this.opportunityCategories || []).filter(
      (item) => item.typeCode === "PaymentStatus"
    )
    this.dealStages = (this.opportunityCategories || []).filter(
      (item) => item.typeCode === "DealStage"
    )
  }

  @action
  async getAdvisoryStage(params) {
    this.advisoryStages = await appDataService.getAdvisoryStage(params)
  }

  @action
  async getCommercialStage(params) {
    this.commercialStages = await appDataService.getCommercialStage(params)
  }

  @action
  async getAdvisoryDealStatus(params) {
    this.advisoryDealStatus = await appDataService.getAdvisoryDealStatus(params)
  }

  @action
  async getCommercialDealStatus(params) {
    this.commercialDealStatus = await appDataService.getCommercialDealStatus(
      params
    )
  }

  @action
  async getPositionLevels(params) {
    this.positionLevels = await appDataService.getPositionLevels(params)
  }

  @action
  async getExchangeRate() {
    this.exchangeRates = await appDataService.getExchangeRates({
      basic: DEFAULT_CURRENCY,
    })
  }

  @action
  async getCountryFull() {
    this.countryFull = await appDataService.getCountryFull({})
  }

  // Project

  @action
  async getSelectOption(params) {
    const res = await appDataService.getRequiredAreaOption(params)
    this.facilityRequiredOption = res
    this.requiredAreaOption = res.filter(
      (item) => item.typeCode === "RequiredArea"
    )
    this.expctedLeasingPeriodOption = res.filter(
      (item) => item.typeCode === "ExpectedLeasingPeriod"
    )
    this.requiredWorkerOption = res.filter(
      (item) => item.typeCode === "RequiredWorker"
    )
    this.requiredPowerOption = res.filter(
      (item) => item.typeCode === "RequiredPower"
    )
    this.wasteOption = res.filter((item) => item.typeCode === "Waste")
    this.capabilityOption = res.filter((item) => item.typeCode === "Capability")
    this.utilityOption = res.filter((item) => item.typeCode === "Utilities")
    this.stateOption = res.filter((item) => item.typeCode === "Stage")
    this.closingOption = res.filter((item) => item.typeCode === "Closing")
    this.closingReasonOption = res.filter(
      (item) => item.typeCode === "ClosingReason"
    )
    this.statusOption = res.filter(
      (item) => item.typeCode === "OpportunityStatus"
    )
    this.facilityTypeOption = res.filter(
      (item) => item.typeCode === "FacilityType"
    )
  }

  @action async getProvince(countryId) {
    this.provinceOption = await appDataService.getProvinces(countryId)
  }

  //PMH
  //Unit
  @action async GetListUnitStatus(keyword) {
    const res = await appDataService.GetListUnitStatus(keyword)
    this.unitStatus = res
    this.unitStatusOtherVacant = res?.filter((item) => item.id !== 1)
  }

  @action async GetListLeadSource(keyword) {
    this.leadSource = await appDataService.GetListLeadSource(keyword)
  }
  //project
  @action async GetListPropertyType(keyword) {
    this.propertyTypes = await appDataService.GetListPropertyType(keyword)
  }

  @action async getListLAStatus(keyword) {
    const res = await appDataService.getListLAStatus(keyword)
    this.laStage = res?.filter((item) => item.code === "LAStage")
    this.leaseAgreementStatus = res?.filter((item) => item.code === "LAStatus")

    this.depositsStatus = res?.filter((item) => item.code === "LADepositStatus")
  }

  @action async getTaskStatus() {
    const res = await appDataService.getTaskStatus()
    this.taskStatus = res
    const statusBoardView = [
      {
        color: "#9393937d",
        name: "Overdue",
        id: taskStatusForNew.overDue,
      },
      {
        color: "#861ad87d",

        name: "DueInThreeDay",
        id: taskStatusForNew.overDueIn3Day,
      },
      {
        color: "#ff632ba8",

        name: "DueToDay",
        id: taskStatusForNew.DueToday,
      },
      {
        color: "#12e7eebf",

        name: "ToDo",
        id: taskStatusForNew.todo,
      },
    ]

    this.taskStatusForBoardView = [
      ...statusBoardView,
      ...res.filter((item) => item.name !== "New"),
    ]
  }

  @action
  async getDepositRefundTypes(params) {
    const res = await appDataService.getDepositRefundTypes(params)
    this.depositRefundTypes = res
  }

  @action
  async getListAmendmentType() {
    const res = await appDataService.getListAmendmentType()
    this.amendmentType = res
  }
  // MasterData
  @action
  async getListUnitType(params?: any) {
    this.isLoading = true
    const result = await unitTypeService
      .getList(params)
      .finally(() => (this.isLoading = false))
    this.unitTypes = result
  }

  @action
  async getListUnitTypeChild(params?: any) {
    this.isLoading = true
    const result = await unitTypeService
      .getListChildren(params)
      .finally(() => (this.isLoading = false))
    this.unitTypeChilds = result
  }
  @action async getListTownShip(params?: any) {
    this.townships = await appDataService.GetListTownShip(params)
  }

  @action async getListProject() {
    const res = await appDataService.getListProject()
    this.projects = res.map((i) => {
      return {
        ...i,
        label: i.projectCode,
      }
    })
  }

  @action async getListTower() {
    this.towers = await appDataService.GetListTower()
  }

  @action async getListTowerWithFilter(pamras: any) {
    this.towersHasfilter = await appDataService.GetListTower(pamras)
  }

  @action async getListFloors(projectId, {}) {
    this.floors = await projectService.getFloors(projectId, {})
  }

  @action async GetListUnitFacility() {
    this.unitFacilities = await appDataService.GetListUnitFacility()
  }
  @action async GetListUnitDesign() {
    this.unitDesigns = await appDataService.GetListUnitDesign()
  }

  @action async GetListProjectFacility() {
    this.projectFacilities = await appDataService.GetListProjectFacility()
  }

  @action async getListEmployee(params?: any) {
    this.listEmployee = await appDataService.getListEmployee(params)
  }
  @action async getListCartTemplateEmail() {
    this.listCartTemplateEmail = await appDataService.getListCartTemplate({
      module: moduleIds.cartEmail,
    })
  }
  @action async getListCartTemplateSms() {
    this.listCartTemplateSms = await appDataService.getListCartTemplate({
      module: moduleIds.cartSms,
    })
  }

  // CRM
  @action
  async getListSource() {
    const res = await customerSourceService.getList()
    this.sources = res
  }
  @action
  async getListPotentialChannel() {
    const res = await appDataService.getListPotentialChannel()
    this.potentialChannel = res
  }

  @action async GetListFacing() {
    this.facing = await appDataService.GetListFacing()
  }
  @action async GetListView() {
    this.view = await viewService.getList()
  }
  @action async getListCart(params?) {
    this.carts = await appDataService.GetListCart(params)
  }
  @action async getListAgencyMaster(params?) {
    this.agencyMasters = await appDataService.GetListAgencyMaster(params)
  }

  // Booking
  @action async getListBookingStatus(params?) {
    this.listBookingStatus = await appDataService.getListBookingStatus(params)
  }

  // Contract
  @action async getListContractType(params?) {
    this.listContractType = await appDataService.getListContractType(params)
  }

  @action async getListPaymentProgress(params?) {
    this.listPaymentProgress = await appDataService.getListPaymentProgress(
      params
    )
  }

  @action async getListWorkDay(params?) {
    this.isLoading = true
    const result = await appDataService
      .getListWorkDay(params)
      .finally(() => (this.isLoading = false))

    this.listWorkDay = result || []
  }

  @action async changeConfigWorkday(body) {
    this.isLoading = true
    await appDataService
      .changeConfigWorkday(body)
      .finally(() => (this.isLoading = false))
  }

  @action async getAllHoliday(params?) {
    this.isLoading = true
    const result = await appDataService
      .getAllHoliday(params)
      .finally(() => (this.isLoading = false))

    this.dataTableHoliday = result || []
  }

  @action async createOrUpdate(body) {
    this.isLoading = true
    await appDataService
      .createOrUpdate(body)
      .finally(() => (this.isLoading = false))
  }

  @action async getListPrintingTemplate(params?) {
    this.listPrintTemplate =
      await systemConfigurationService.getListPrintingTemplate(params)
  }
}

export default AppDataStore
