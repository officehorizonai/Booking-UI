import { action, makeAutoObservable, observable } from "mobx"
import budgetService from "../../services/budget/budgetService"
import type { PagedResultDto } from "@services/dto/pagedResultDto"

class BudgetStore {
  // Master Data
  @observable listProject: any[] = []
  @observable listTownship: any[] = []


  @observable isLoading!: boolean
  @observable editCampaign!: any

  // Township Budget
  @observable townshipBudgets: PagedResultDto<any> = { items: [], totalCount: 0 }
  @observable townshipBudget: any = {}
  @observable sumaryTownshipBudget: any = {}
  @observable isLoadingDetail!: boolean

  // Phase
  @observable phases: PagedResultDto<any> = { items: [], totalCount: 0 }
  @observable phasesSummary: any = {}
  @observable phaseDetail: any = {}
  @observable activePhases: any[] = []
  @observable phaseByUnit: any = {}

  // Budget Type Definition
  @observable budgetTypeDefinitions: any[] = []

  // Budget Promotion Type
  @observable budgetPromotionTypes: any[] = []
  @observable budgetPromotionType: any = {}

  // WBS Definition
  @observable wbsDefinitions: PagedResultDto<any> = { items: [], totalCount: 0 }

  // Allocation
  @observable integrityCheck: any = {}

  // Balance (Dashboard)
  @observable balanceTownship: any = {}
  @observable balancePhase: any[] = []
  @observable balanceBudget: any[] = []
  @observable balanceCategory: any[] = []
  @observable balanceWbs: any = {}

  // Promotion (CTKM)
  @observable promotionDataRule: any = {}
  @observable promotionDetail: any = {}
  @observable promotions: PagedResultDto<any> = { items: [], totalCount: 0 }

  // Commission (HHĐL)
  @observable commissionDetail: any = {}
  @observable commissions: PagedResultDto<any> = { items: [], totalCount: 0 }

  // Budget Adjustments
  @observable requestAdjustments: PagedResultDto<any> = { items: [], totalCount: 0 }
  @observable requestDetail: any = {}
  @observable statisticsAdjustments: any = {}
  // Budget
  @observable budgetTownship: any = {}
  @observable budgetPhase: any = {}

  // Budget Allocation
  @observable masterPhaseAllocations: any[] = []
  @observable masterStructure: any = {}
  @observable budgetBalancesByPhase: any = []
  @observable allocationDetailByCategory: any = {}

  constructor() {
    makeAutoObservable(this)
  }

  // ====================  MASTER DATA  ====================
  @action
  async getTownShips() {
    this.listTownship = await budgetService
      .getTownShips()
  }
  @action
  async getProjectByTownship(params: any) {
    const res = await budgetService
      .getProjectByTownship(params)
    this.listProject = res
    return res

  }

  // ==================== TOWNSHIP BUDGET ====================

  @action
  async createTownshipBudget(body: any) {
    this.isLoading = true
    const result = await budgetService
      .createTownshipBudget(body)
      .finally(() => (this.isLoading = false))
    return result
  }
  @action
  async updateTownshipBudget(body: any) {
    this.isLoading = true
    const result = await budgetService
      .updateTownshipBudget(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async getSumaryTownshipBudget() {
    this.sumaryTownshipBudget = await budgetService
      .getSumaryTownshipBudget()
  }
  @action
  async getAllTownshipBudget(params: any) {
    this.isLoading = true
    this.townshipBudgets = await budgetService
      .getAllTownshipBudget(params)
      .finally(() => (this.isLoading = false))
  }
  @action
  async getTownshipBudget(townshipId: any) {
    this.isLoadingDetail = true
    this.townshipBudget = await budgetService
      .getTownshipBudget(townshipId)
      .finally(() => (this.isLoadingDetail = false))
  }

  @action
  async getTownshipAuditLogs(id: any, params?: any) {
    return await budgetService.getTownshipAuditLogs(id, params)
  }

  @action
  async getPhaseAuditLogs(id: any, params?: any) {
    return await budgetService.getPhaseAuditLogs(id, params)
  }

  // ==================== PHASE ====================

  @action
  async createPhase(body: any) {
    this.isLoading = true
    const result = await budgetService
      .createPhase(body)
      .finally(() => (this.isLoading = false))
    return result
  }
  @action
  async updatePhase(body: any) {
    this.isLoading = true
    const result = await budgetService
      .updatePhase(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async deletePhase(phaseId: any) {
    this.isLoading = true
    const result = await budgetService
      .deletePhase(phaseId)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async getPhasesSummary(params?: any) {
    this.phasesSummary = await budgetService
      .getPhasesSummary(params)
  }

  @action
  async getPhases(params?: any) {
    this.isLoading = true
    this.phases = await budgetService
      .getPhases(params)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getPhaseDetail(params) {
    this.isLoadingDetail = true
    this.phaseDetail = await budgetService
      .getPhaseDetail(params)
      .finally(() => (this.isLoadingDetail = false))
    return this.phaseDetail
  }

  @action
  async getActivePhases(townshipId: number) {
    this.isLoading = true
    this.activePhases = await budgetService
      .getActivePhases(townshipId)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getPhaseByUnit(unitId: number, townshipId: number) {
    this.isLoading = true
    this.phaseByUnit = await budgetService
      .getPhaseByUnit(unitId, townshipId)
      .finally(() => (this.isLoading = false))
  }

  // ==================== BUDGET TYPE DEFINITION ====================

  @action
  async getBudgetTypeDefinitions(params?: any, loading = true) {
    if (loading) this.isLoading = true
    this.budgetTypeDefinitions = await budgetService
      .getBudgetTypeDefinitions(params)
      .finally(() => { if (loading) this.isLoading = false })
  }

  @action
  async createBudgetTypeDefinition(body: any) {
    this.isLoading = true
    const result = await budgetService
      .createBudgetTypeDefinition(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async updateBudgetTypeDefinition(id: string, body: any) {
    this.isLoading = true
    const result = await budgetService
      .updateBudgetTypeDefinition(id, body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async deactivateBudgetTypeDefinition(id: string) {
    this.isLoading = true
    const result = await budgetService
      .deactivateBudgetTypeDefinition(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async activateBudgetTypeDefinition(id: string) {
    this.isLoading = true
    const result = await budgetService
      .activateBudgetTypeDefinition(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async deleteBudgetTypeDefinition(id: string) {
    this.isLoading = true
    const result = await budgetService
      .deleteBudgetTypeDefinition(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async getBudgetTypeDefinitionAuditLogs(id: any, params?: any) {
    return await budgetService.getBudgetTypeDefinitionAuditLogs(id, params)
  }

  // ==================== BUDGET PROMOTION TYPE ====================

  @action
  async getBudgetPromotionTypes(params?: any, loading = true) {
    if (loading) this.isLoading = true
    this.budgetPromotionTypes = await budgetService
      .getBudgetPromotionTypes(params)
      .finally(() => { if (loading) this.isLoading = false })
  }

  @action
  async getBudgetPromotionType(id: string, loading = true) {
    if (loading) this.isLoading = true
    this.budgetPromotionType = await budgetService
      .getBudgetPromotionType(id)
      .finally(() => { if (loading) this.isLoading = false })
    return this.budgetPromotionType
  }

  @action
  async createBudgetPromotionType(body: any) {
    this.isLoading = true
    const result = await budgetService
      .createBudgetPromotionType(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async updateBudgetPromotionType(id: string, body: any) {
    this.isLoading = true
    const result = await budgetService
      .updateBudgetPromotionType(id, body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async deleteBudgetPromotionType(id: string) {
    this.isLoading = true
    const result = await budgetService
      .deleteBudgetPromotionType(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async getBudgetPromotionTypeAuditLogs(id: any, params?: any) {
    return await budgetService.getBudgetPromotionTypeAuditLogs(id, params)
  }


  // ==================== WBS DEFINITION ====================

  @action
  async getAllWbs(params?: any) {
    this.isLoading = true
    this.wbsDefinitions = await budgetService
      .getAllWbs(params)
      .finally(() => (this.isLoading = false))
  }

  @action
  async createBudgetWbsDefinition(body: any) {
    this.isLoading = true
    const result = await budgetService
      .createBudgetWbsDefinition(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async updateBudgetWbsDefinition(id: string, body: any) {
    this.isLoading = true
    const result = await budgetService
      .updateBudgetWbsDefinition(id, body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async deactivateBudgetWbsDefinition(id: string) {
    this.isLoading = true
    const result = await budgetService
      .deactivateBudgetWbsDefinition(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async activateBudgetWbsDefinition(id: string) {
    this.isLoading = true
    const result = await budgetService
      .activateBudgetWbsDefinition(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async deleteBudgetWbsDefinition(id: string) {
    this.isLoading = true
    const result = await budgetService
      .deleteBudgetWbsDefinition(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async getWbsAuditLogs(id: any, params?: any) {
    return await budgetService.getWbsAuditLogs(id, params)
  }






  // ==================== BALANCE (Dashboard) ====================

  @action
  async getBalanceTownship(townshipId: number) {
    this.isLoading = true
    this.balanceTownship = await budgetService
      .getBalanceTownship(townshipId)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getBalancePhase(townshipId: number) {
    this.isLoading = true
    this.balancePhase = await budgetService
      .getBalancePhase(townshipId)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getBalanceBudget(townshipId: number) {
    this.isLoading = true
    this.balanceBudget = await budgetService
      .getBalanceBudget(townshipId)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getBalanceCategory(townshipId: number) {
    this.isLoading = true
    this.balanceCategory = await budgetService
      .getBalanceCategory(townshipId)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getBalanceWbs(wbsCode: string) {
    this.isLoading = true
    this.balanceWbs = await budgetService
      .getBalanceWbs(wbsCode)
      .finally(() => (this.isLoading = false))
  }

  // ==================== PROMOTION (CTKM) ====================

  @action
  async createPromotion(body: any) {
    this.isLoading = true
    const result = await budgetService
      .createPromotion(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async updatePromotion(id: string, body: any) {
    this.isLoading = true
    const result = await budgetService
      .updatePromotion(id, body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async submitForApprovalPromotion(id: string) {
    this.isLoading = true
    const result = await budgetService
      .submitForApprovalPromotion(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async approvePromotion(body: any, id: string) {
    this.isLoading = true
    const result = await budgetService
      .approvePromotion(body, id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async rejectPromotion(body: any, id: string) {
    this.isLoading = true
    const result = await budgetService
      .rejectPromotion(body, id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async activatePromotion(id: string) {
    this.isLoading = true
    const result = await budgetService
      .activatePromotion(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async closePromotion(id: string) {
    this.isLoading = true
    const result = await budgetService
      .closePromotion(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async getPromotion(id: string) {
    this.isLoadingDetail = true
    this.promotionDetail = {}
    this.promotionDetail = await budgetService
      .getPromotion(id)
      .finally(() => (this.isLoadingDetail = false))
    return this.promotionDetail
  }

  @action
  async getPromotions(params?: any) {
    this.isLoading = true
    this.promotions = await budgetService
      .getPromotions(params)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getPromotionDataRule(id: string) {
    this.isLoading = true
    this.promotionDataRule = await budgetService
      .getPromotionDataRule(id)
      .finally(() => (this.isLoading = false))
  }

  @action
  async deletePromotion(id: string) {
    this.isLoading = true
    const result = await budgetService
      .deletePromotion(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  // ==================== COMMISSION (HHĐL) ====================

  @action
  async createCommission(body: any) {
    this.isLoading = true
    const result = await budgetService
      .createCommission(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async updateCommission(id: string, body: any) {
    this.isLoading = true
    const result = await budgetService
      .updateCommission(id, body)
      .finally(() => (this.isLoading = false))
    return result
  }
  @action
  async submitForApprovalCommission(id: string) {
    this.isLoading = true
    const result = await budgetService
      .submitForApprovalCommission(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async approveCommission(body: any, id: string) {
    this.isLoading = true
    const result = await budgetService
      .approveCommission(body, id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async rejectCommission(body: any, id: string) {
    this.isLoading = true
    const result = await budgetService
      .rejectCommission(body, id)
      .finally(() => (this.isLoading = false))
    return result
  }
  @action
  async activeCommission(id: string) {
    this.isLoading = true
    const result = await budgetService
      .activeCommission(id)
      .finally(() => (this.isLoading = false))
    return result
  }
  @action
  async closeCommission(id: string) {
    this.isLoading = true
    const result = await budgetService
      .closeCommission(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async getCommission(id: string) {
    this.isLoadingDetail = true
    this.commissionDetail = {}
    this.commissionDetail = await budgetService
      .getCommission(id)
      .finally(() => (this.isLoadingDetail = false))
    return this.commissionDetail
  }

  @action
  async getListCommissions(params?: any) {
    this.isLoading = true
    this.commissions = await budgetService
      .getListCommissions(params)
      .finally(() => (this.isLoading = false))
  }

  @action
  async deleteCommission(id: string) {
    this.isLoading = true
    const result = await budgetService
      .deleteCommission(id)
      .finally(() => (this.isLoading = false))
    return result
  }

  // ==================== BUDGET ADJUSTMENT ====================

  @action
  async requestTownshipAdjustment(body: any) {
    this.isLoading = true
    const result = await budgetService
      .requestTownshipAdjustment(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async requestPhaseAdjustment(body: any) {
    this.isLoading = true
    const result = await budgetService
      .requestPhaseAdjustment(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async approveAdjustment(id: string, body: any) {
    this.isLoading = true
    const result = await budgetService
      .approveAdjustment(id, body)
      .finally(() => (this.isLoading = false))
    return result
  }
  @action
  async getBudgetPhase(params: any) {
    this.budgetPhase = await budgetService
      .getBudgetPhase(params)
  }
  @action
  async getBudgetTownship(params: any) {
    this.budgetTownship = await budgetService
      .getBudgetTownship(params)
  }
  @action
  async rejectAdjustment(id: string, body: any) {
    this.isLoading = true
    const result = await budgetService
      .rejectAdjustment(id, body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async getRequestAdjustments(params?: any) {
    this.isLoading = true
    this.requestAdjustments = await budgetService
      .getRequestAdjustments(params)
      .finally(() => (this.isLoading = false))
  }
  @action
  async getRequestDetail(requestId?: any) {
    this.isLoadingDetail = true
    this.requestDetail = await budgetService
      .getRequestDetail(requestId)
      .finally(() => (this.isLoadingDetail = false))
  }

  @action
  async getStatisticsAdjustments(params?: any) {
    this.statisticsAdjustments = await budgetService
      .getStatisticsAdjustments(params)
  }

  // ==================== BUDGET ALLOCATION ====================

  @action
  async getMasterPhaseAllocations(params?: any) {
    this.isLoading = true
    this.masterPhaseAllocations = await budgetService
      .getMasterPhaseAllocations(params)
      .finally(() => (this.isLoading = false))
  }
  @action
  async getMasterStructure(params: { townshipId: number, phaseId?: number }) {
    this.isLoadingDetail = true
    this.masterStructure = await budgetService
      .getMasterStructure(params)
      .finally(() => (this.isLoadingDetail = false))
  }
  @action
  async configureDynamicMasterStructure(body: any) {
    this.isLoading = true
    const result = await budgetService
      .configureDynamicMasterStructure(body)
      .finally(() => (this.isLoading = false))
    return result
  }
  @action
  async getBudgetBalancesByPhase(params: { townshipId: any, phaseId: any }) {
    this.isLoadingDetail = true
    this.budgetBalancesByPhase = await budgetService
      .getBudgetBalancesByPhase(params)
      .finally(() => (this.isLoadingDetail = false))
  }

  @action
  async getAllocationDetailByCategory(params: { budgetId: any, budgetType: any }) {
    this.isLoadingDetail = true
    this.allocationDetailByCategory = await budgetService
      .getAllocationDetailByCategory(params)
      .finally(() => (this.isLoadingDetail = false))
    return this.allocationDetailByCategory
  }


  @action
  async allocateBudgetCategories(body: any) {
    this.isLoading = true
    const result = await budgetService
      .allocateBudgetCategories(body)
      .finally(() => (this.isLoading = false))
    return result
  }

  @action
  async getMasterAllocationAuditLogs(phaseId: any, params?: any) {
    return await budgetService.getMasterAllocationAuditLogs(phaseId, params)
  }

  @action
  async getCategoryAllocationAuditLogs(budgetId: any, params?: any) {
    return await budgetService.getCategoryAllocationAuditLogs(budgetId, params)
  }

}

export default BudgetStore
