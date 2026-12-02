import { PagedResultDto } from "@services/dto/pagedResultDto"
import { LNotification } from "../../lib/abpUtility"
import { notifySuccess } from "../../lib/helper"
import http, { getUploadBaseUrl } from "../httpService"

class BudgetService {

  // ====================  MASTER DATA  ====================
  public async getTownShips(): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetTownship/getTownShips`)
    return res.data.result
  }
  public async getProjectByTownship(params): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetTownship/GetProjectByTownship`, { params })
    return res.data.result
  }
  public async getBlockByProject(params): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetTownship/GetBlockByProject`, { params })//params: projectId
    return res.data.result
  }
  public async getUnitByBlock(params): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetTownship/GetUnitByBlock`, { params }) //params: blockIds
    return res.data.result
  }


  // ==================== TOWNSHIP BUDGET ====================

  // Thiết lập ngân sách tổng cho Township
  public async createTownshipBudget(body: any) {
    const result = await http.post("/api/services/app/BudgetTownship/Create", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }
  public async updateTownshipBudget(body: any) {
    const result = await http.put("/api/services/app/BudgetTownship/Update", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }
  public async getSumaryTownshipBudget(): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetTownship/GetSummary`)
    return res.data.result
  }
  public async getAllTownshipBudget(params): Promise<PagedResultDto<any>> {
    const res = await http.get(`/api/services/app/BudgetTownship/GetAll`, { params })
    return res.data.result
  }

  // Lấy thông tin ngân sách Township
  public async getTownshipBudget(townshipId: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetTownship/Get?townshipId=${townshipId}`)
    return res.data.result
  }

  // ==================== PHASE ====================

  // Tạo Phase mới (auto Active)
  public async createPhase(body: any) {
    const result = await http.post("/api/services/app/BudgetPhase/Create", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }
  // Update Phase 
  public async updatePhase(body: any) {
    const result = await http.put("/api/services/app/BudgetPhase/UpdatePhase", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Xóa Phase
  public async deletePhase(phaseId: any) {
    const result = await http.delete(`/api/services/app/BudgetPhase/DeletePhase`, { params: { phaseId } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("DELETE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Danh sách Phase theo Township

  public async getPhasesSummary(params?: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetPhase/GetPhaseSummary`, { params })
    return res.data.result
  }
  public async getPhases(params?: any): Promise<PagedResultDto<any>> {
    const requestParams = typeof params === "number" ? { townshipId: params } : params;
    const res = await http.get(`/api/services/app/BudgetPhase/GetPhaseList`, { params: requestParams })
    return res.data.result || { items: [], totalCount: 0 }
  }

  public async getPhaseDetail(params?: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetPhase/GetPhaseDetail`, { params })
    return res.data.result
  }

  // Danh sách Phase Active theo Township
  public async getActivePhases(townshipId: number): Promise<any> {
    const res = await http.get(`/api/phases/active`, { params: { townshipId } })
    return res.data.result
  }

  // Tìm Phase theo Unit
  public async getPhaseByUnit(
    unitId: number,
    townshipId: number
  ): Promise<any> {
    const res = await http.get(`/api/phases/by-unit`, {
      params: { unitId, townshipId },
    })
    return res.data.result
  }

  // ==================== BUDGET TYPE DEFINITION ====================

  // Danh sách loại quỹ 
  public async getBudgetTypeDefinitions(params?: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetTypeDefinition/GetList`, {
      params,
    })
    return res.data.result
  }

  // Tạo loại quỹ mới
  public async createBudgetTypeDefinition(body: any) {
    const result = await http.post("/api/services/app/BudgetTypeDefinition/Create", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Cập nhật loại quỹ (DisplayName, SortOrder)
  public async updateBudgetTypeDefinition(id: string, body: any) {
    const result = await http.put(`/api/services/app/BudgetTypeDefinition/Update`, body, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Vô hiệu hóa loại quỹ
  public async deactivateBudgetTypeDefinition(id: string) {
    const result = await http.post(
      `/api/services/app/BudgetTypeDefinition/Deactivate`, null, { params: { id } }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Kích hoạt lại loại quỹ
  public async activateBudgetTypeDefinition(id: string) {
    const result = await http.post(`/api/services/app/BudgetTypeDefinition/Activate`, null, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Xóa loại quỹ (chỉ khi Inactive và chưa được sử dụng)
  public async deleteBudgetTypeDefinition(id: string) {
    const result = await http.delete(`/api/services/app/BudgetTypeDefinition/Delete`, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("DELETE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Lấy lịch sử thay đổi của loại quỹ
  public async getBudgetTypeDefinitionAuditLogs(id: any, params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/BudgetTypeDefinition/GetAuditLogs", {
      params: { id, ...params },
    })
    return res.data.result
  }

  // ==================== BUDGET PROMOTION TYPE ====================

  // Danh sách loại CTKM
  public async getBudgetPromotionTypes(params?: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetPromotionType/GetAll`, { params })
    return res.data.result
  }

  // Lấy chi tiết loại CTKM
  public async getBudgetPromotionType(id: string): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetPromotionType/Get`, { params: { id } })
    return res.data.result
  }

  // Tạo mới loại CTKM
  public async createBudgetPromotionType(body: any) {
    const result = await http.post("/api/services/app/BudgetPromotionType/Create", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Cập nhật loại CTKM
  public async updateBudgetPromotionType(id: string, body: any) {
    const result = await http.put(`/api/services/app/BudgetPromotionType/Update`, body, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Xóa loại CTKM
  public async deleteBudgetPromotionType(id: string) {
    const result = await http.delete(`/api/services/app/BudgetPromotionType/Delete`, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("DELETE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Lấy lịch sử thay đổi của loại chương trình khuyến mãi
  public async getBudgetPromotionTypeAuditLogs(id: any, params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/BudgetPromotionType/GetAuditLogs", {
      params: { id, ...params },
    })
    return res.data.result
  }


  // ==================== WBS ====================

  // Danh sách WBS 
  public async getAllWbs(params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get(`/api/services/app/BudgetWbsDefinition/GetList`, {
      params,
    })
    return res.data.result
  }

  // Tạo WBS mới
  public async createBudgetWbsDefinition(body: any) {
    const result = await http.post("/api/services/app/BudgetWbsDefinition/Create", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Cập nhật WBS (DisplayName, SortOrder)
  public async updateBudgetWbsDefinition(id: string, body: any) {
    const result = await http.put(`/api/services/app/BudgetWbsDefinition/Update`, body, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Vô hiệu hóa WBS
  public async deactivateBudgetWbsDefinition(id: string) {
    const result = await http.post(
      `/api/services/app/BudgetWbsDefinition/Deactivate`, null, { params: { id } }
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Kích hoạt lại WBS
  public async activateBudgetWbsDefinition(id: string) {
    const result = await http.post(`/api/services/app/BudgetWbsDefinition/Activate`, null, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Xóa WBS (chỉ khi chưa được sử dụng)
  public async deleteBudgetWbsDefinition(id: string) {
    const result = await http.delete(`/api/services/app/BudgetWbsDefinition/Delete`, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("DELETE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Lấy lịch sử thay đổi của WBS
  public async getWbsAuditLogs(id: any, params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/BudgetWbsDefinition/GetAuditLogs", {
      params: { id, ...params },
    })
    return res.data.result
  }




  // ==================== BALANCE (Dashboard) ====================

  // Tổng quan số dư Township
  public async getBalanceTownship(townshipId?: number): Promise<any> {
    const res = await http.get(
      `/api/services/app/BudgetAllocation/GetTownshipBalance`, { params: { townshipId } }
    )
    return res.data.result
  }

  // Số dư theo Phase
  public async getBalancePhase(townshipId: number): Promise<any> {
    const res = await http.get(`/api/allocations/balances/phase`, {
      params: { townshipId },
    })
    return res.data.result
  }

  // Số dư theo Budget
  public async getBalanceBudget(townshipId: number): Promise<any> {
    const res = await http.get(`/api/allocations/balances/budget`, {
      params: { townshipId },
    })
    return res.data.result
  }

  // Số dư theo Category
  public async getBalanceCategory(townshipId: number): Promise<any> {
    const res = await http.get(`/api/allocations/balances/category`, {
      params: { townshipId },
    })
    return res.data.result
  }

  // Số dư WBS cụ thể
  public async getBalanceWbs(wbsCode: string): Promise<any> {
    const res = await http.get(`/api/allocations/balances/wbs/${wbsCode}`)
    return res.data.result
  }

  // ==================== REPORT (Dashboard) ====================

  // Báo cáo ngân sách tổng hợp (Report_BM_Total)
  public async getTotalReport(params: { townshipId: number; projectId?: number; phaseId?: string }): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetReport/GetTotalReport`, { params })
    return res.data.result
  }

  // ==================== PROMOTION (CTKM) ====================

  // Tạo chương trình Khuyến mãi
  public async createPromotion(body: any) {
    const result = await http.post("/api/services/app/BudgetPromotion/Create", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Cập nhật chương trình Khuyến mãi
  public async updatePromotion(id: string, body: any) {
    const result = await http.put(`/api/services/app/BudgetPromotion/Update`, body, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Gửi duyệt chương trình Khuyến mãi
  public async submitForApprovalPromotion(id: any) {
    const result = await http.post("/api/services/app/BudgetPromotion/SubmitForApproval", null, { params: { id } })
    return result.data.result
  }

  // Phê duyệt chương trình Khuyến mãi
  public async approvePromotion(body: any, id: any) {
    const result = await http.post("/api/services/app/BudgetPromotion/Approve", body, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Từ chối chương trình Khuyến mãi
  public async rejectPromotion(body: any, id: any) {
    const result = await http.post("/api/services/app/BudgetPromotion/Reject", body, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Kích hoạt chương trình Khuyến mãi
  public async activatePromotion(id: any) {
    const result = await http.post("/api/services/app/BudgetPromotion/Activate", null, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Đóng chương trình Khuyến mãi
  public async closePromotion(id: any) {
    const result = await http.post("/api/services/app/BudgetPromotion/Close", null, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Chi tiết chương trình Khuyến mãi
  public async getPromotion(id: string): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetPromotion/Get`, { params: { id } })
    return res.data.result
  }

  // Danh sách chương trình Khuyến mãi
  public async getPromotions(params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get(`/api/services/app/BudgetPromotion/GetList`, { params })
    return res.data.result
  }

  // Lấy Data Rule (CRM gọi)
  public async getPromotionDataRule(id: string): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetPromotion/GetDataRule`, { params: { id } })
    return res.data.result
  }

  // Lấy lịch sử thay đổi của Chương trình Khuyến mãi
  public async getPromotionAuditLogs(id: any, params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/BudgetPromotion/GetAuditLogs", {
      params: { id, ...params },
    })
    return res.data.result
  }

  // Thông tin chung + danh sách booking/hợp đồng sử dụng CTKM
  public async getPromotionBudgetSummary(promotionProgramId: any): Promise<any> {
    const res = await http.get("api/services/app/BudgetTransactionInvestigation/GetPromotionBudgetSummary", {
      params: { promotionProgramId },
    })
    return res.data.result
  }

  // Lấy danh sách khuyến mãi áp dụng được cho unit (dùng trong Booking)
  public async getApplicablePromotions(params: {
    UnitCode: string
    BookingDate: string
    UniqueId?: string
  }): Promise<any[]> {
    const res = await http.get(
      "/api/services/app/BudgetPromotion/GetApplicablePromotions",
      { params }
    )
    return res.data.result
  }

  // Xóa chương trình Khuyến mãi
  public async deletePromotion(id: string) {
    const result = await http.delete(`/api/services/app/BudgetPromotion/Delete`, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("DELETE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // ==================== COMMISSION (HHĐL) ====================

  // Tạo chính sách Hoa hồng
  public async createCommission(body: any) {
    const result = await http.post("/api/services/app/BudgetCommission/Create", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Cập nhật chính sách Hoa hồng
  public async updateCommission(id: string, body: any) {
    const result = await http.put(`/api/services/app/BudgetCommission/Update`, body, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }
  // gửi duyệt hoa hồng
  public async submitForApprovalCommission(id: any) {
    const result = await http.post("/api/services/app/BudgetCommission/SubmitForApproval", null, { params: { id } })
    return result.data.result
  }
  // duyệt hoa hồng
  public async approveCommission(body: any, id: any) {
    const result = await http.post("/api/services/app/BudgetCommission/Approve", body, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }
  public async rejectCommission(body: any, id: any) {
    const result = await http.post("/api/services/app/BudgetCommission/Reject", body, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }
  //Active hoa hồng
  public async activeCommission(id: any) {
    const result = await http.post("/api/services/app/BudgetCommission/Activate", null, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }
  public async closeCommission(id: any) {
    const result = await http.post("/api/services/app/BudgetCommission/Close", null, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }
  // get chi tiết hoa hồng
  public async getCommission(id: string): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetCommission/Get`, { params: { id } })
    return res.data.result
  }

  // Danh sách chính sách Hoa hồng
  public async getListCommissions(params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get(`/api/services/app/BudgetCommission/GetList`, { params })
    return res.data.result
  }

  // get ds Hoa hồng cho project
  public async getCommissionByProject(projectId: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetCommission/GetByProject`, { params: { projectId } })
    return res.data.result
  }

  // get WBS payload cho budget commission

  public async getCommissionWbsPayload(id: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetCommission/GetWbsPayload`, { params: { id } })
    return res.data.result
  }

  // Lấy lịch sử thay đổi của Phase
  public async getPhaseAuditLogs(id: any, params?: any): Promise<PagedResultDto<any>> {

    const res = await http.get("api/services/app/BudgetPhase/GetAuditLogs", {
      params: { id, ...params },
    })
    return res.data.result

  }

  // Lấy lịch sử thay đổi của Township Budget
  public async getTownshipAuditLogs(id: any, params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/BudgetTownship/GetAuditLogs", {
      params: { id, ...params },
    })
    return res.data.result
  }

  // Lấy lịch sử thay đổi của chính sách Hoa hồng
  public async getCommissionAuditLogs(id: any, params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/BudgetCommission/GetAuditLogs", {
      params: { id, ...params },
    })
    return res.data.result
  }

  // Xóa chính sách Hoa hồng
  public async deleteCommission(id: string) {
    const result = await http.delete(`/api/services/app/BudgetCommission/Delete`, { params: { id } })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("DELETE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // ==================== BUDGET ADJUSTMENT ====================

  // Yêu cầu điều chỉnh ngân sách Township
  public async requestTownshipAdjustment(body: any) {
    const result = await http.post("/api/services/app/BudgetAdjustment/Township", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Yêu cầu điều chỉnh ngân sách Phase
  public async requestPhaseAdjustment(body: any) {
    const result = await http.post("/api/services/app/BudgetAdjustment/Phase", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Phê duyệt yêu cầu điều chỉnh
  public async approveAdjustment(id: string, body: any) {
    const result = await http.post(`/api/services/app/BudgetAdjustment/Approve`, body, {
      params: { requestId: id }
    })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Từ chối yêu cầu điều chỉnh
  public async rejectAdjustment(id: string, body: any) {
    const result = await http.post(`/api/services/app/BudgetAdjustment/Reject`, body, {
      params: { requestId: id }
    })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )
    return result.data.result
  }
  // Danh sách yêu cầu điều chỉnh ngân sách
  public async getRequestAdjustments(params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get(`/api/services/app/BudgetAdjustment/GetRequests`, { params })
    return res.data.result
  }
  // Chi tiết yêu cầu điều chỉnh ngân sách
  public async getRequestDetail(requestId?: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetAdjustment/GetRequestDetail`, {
      params: { requestId }
    })
    return res.data.result
  }
  // Danh sách yêu cầu điều chỉnh ngân sách
  public async getBudgetTownship(params?: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetAdjustment/GetTownshipBudget`, { params })
    return res.data.result
  }

  // Danh sách yêu cầu điều chỉnh ngân sách
  public async getBudgetPhase(params?: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetAdjustment/GetPhaseBudget`, { params })
    return res.data.result
  }

  // Overview điều chỉnh ngân sách
  public async getStatisticsAdjustments(params?: any): Promise<any> {
    const res = await http.get(`/api/services/app/BudgetAdjustment/GetStatistics`, { params })
    return res.data.result
  }

  // ==================== BUDGET ALLOCATION ====================

  // Master phase phân bổ
  public async getMasterPhaseAllocations(params?: any): Promise<any> {
    const res = await http.get("/api/services/app/BudgetAllocation/GetAllPhasesAllocationOverview", { params })
    return res.data.result
  }
  // Detail master 
  public async getMasterStructure(params: { townshipId: number, phaseId?: number }): Promise<any> {
    const res = await http.get("/api/services/app/BudgetAllocation/GetMasterStructure", { params })
    return res.data.result
  }
  // Cấu hình cơ cấu quỹ động (Dynamic Master Structure)
  public async configureDynamicMasterStructure(body: any) {
    const result = await http.post(
      "/api/services/app/BudgetAllocation/MasterStructure",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }
  //Detail category
  public async getBudgetBalancesByPhase(params: { townshipId: any, phaseId: any }): Promise<any> {
    const res = await http.get("/api/services/app/BudgetAllocation/GetBudgetBalancesByPhase", { params })
    return res.data.result
  }

  // Chi tiết phân bổ theo loại quỹ (danh sách CTKM & HHĐL)
  public async getAllocationDetailByCategory(params: { budgetId: any, budgetType: any }): Promise<any> {
    const res = await http.get("/api/services/app/BudgetAllocation/GetAllocationDetailByCategory", { params })
    return res.data.result
  }

  // ==================== PROMOTION ATTACHMENTS ====================

  // Upload file attachment lên temp storage
  public async uploadPromotionTempFile(file: File): Promise<string> {
    const formData = new FormData()
    formData.append("file", file)
    const result = await http.post("/api/services/app/BudgetPromotion/UploadTempFile", formData, {
      baseURL: getUploadBaseUrl(),
      headers: { "content-type": "multipart/form-data" },
    })
    return result.data.result // returns tempFilePath
  }

  // Phân bổ quỹ → CTKM/HHĐL
  public async allocateBudgetCategories(body: any) {
    const result = await http.post("/api/services/app/BudgetAllocation/BudgetCategory", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )
    return result.data.result
  }

  // Lấy lịch sử thay đổi cơ cấu Master cho 1 Phase (gom tất cả Budget thuộc Phase)
  public async getMasterAllocationAuditLogs(phaseId: any, params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/BudgetAllocation/GetMasterAuditLogs", {
      params: { phaseId, ...params },
    })
    return res.data.result
  }

  // Lấy lịch sử thay đổi phân bổ hạng mục cho 1 Fund (theo budgetId)
  public async getCategoryAllocationAuditLogs(budgetId: any, params?: any): Promise<PagedResultDto<any>> {
    const res = await http.get("api/services/app/BudgetAllocation/GetAuditLogs", {
      params: { budgetId, ...params },
    })
    return res.data.result
  }


}

export default new BudgetService()
