import { LNotification } from "@lib/abpUtility"
import { AppConfiguration } from "@lib/appconst"
import { notifySuccess } from "@lib/helper"
import axios from "axios"
import { PagedResultDto } from "./dto/pagedResultDto"
import http from "./httpService"

class AppDataService {
  public async getAppConfiguration(): Promise<any> {
    const envApiUrl = process.env.REACT_APP_APP_API_URL
    const envBaseUrl = process.env.REACT_APP_APP_BASE_URL
    const envSocketHub = process.env.REACT_APP_SOCKET_HUB

    if (envApiUrl && envBaseUrl) {
      AppConfiguration.remoteServiceBaseUrl = envApiUrl
      AppConfiguration.appBaseUrl = envBaseUrl
      AppConfiguration.socketHub = envSocketHub || envApiUrl
      http.defaults.baseURL = envApiUrl
      return
    }

    const httpTemp = axios.create()
    const result = await httpTemp.get("/configuration.json")
    AppConfiguration.remoteServiceBaseUrl = result.data.remoteServiceBaseUrl
    AppConfiguration.appBaseUrl = result.data.appBaseUrl
    AppConfiguration.appLayoutConfig = result.data.appLayoutConfig
    http.defaults.baseURL = result.data.remoteServiceBaseUrl
  }
  public async getLinkDashboard(): Promise<any> {
    const res = await http.get("api/Statistic/GetLinkDashboard")
    const { result } = res.data
    return result
  }

  public async getCountries(params: any): Promise<any> {
    const res = await http.get("api/services/app/Category/GetListCountry", {
      ...params,
    })
    const { result } = res.data
    // return (result || []).map((item) => {
    //   item.phoneCodeName = `${item.countryCode} (+${item.phoneCode})`;
    //   item.name = item.countryName;
    //   item.label = item.countryName;
    //   item.value = item.id;
    //   item.isLeaf = false; // for Cascader
    //   return item;
    // });
    return result
  }

  public async getCountryFull(params: any): Promise<any> {
    const res = await http.get("api/services/app/Category/GetListCountryFull", {
      ...params,
    })
    const { result } = res.data
    return (result || []).map((item) => {
      item.name = item.countryName
      item.label = item.countryName
      item.value = item.id
      item.isLeaf = false // for Cascader
      item.children = (item.provinces || []).map((item) => ({
        ...item,
        name: item.provinceName,
        label: item.provinceName,
        value: item.id,
        isLeaf: false,
        children: (item.districts || []).map((item) => ({
          ...item,
          name: item.districtName,
          label: item.districtName,
          value: item.id,
        })),
      }))
      return item
    })
  }

  public async getProvinces(countryId: any): Promise<any> {
    const res = await http.get(`api/services/app/Category/GetListProvince`, {
      params: { countryId },
    })
    const { result } = res.data
    return (result || []).map((item) => {
      item.name = item.provinceName
      item.label = item.provinceName
      item.value = item.id
      return item
    })
  }

  public async getDistricts(provinceId): Promise<any> {
    const res = await http.get(`api/services/app/Category/GetListDistrict`, {
      params: { provinceId },
    })
    const { result } = res.data
    return (result || []).map((item) => {
      item.name = item.districtName
      item.label = item.districtName
      item.value = item.id
      return item
    })
  }
  public async getProjectProvinces(countryId: any): Promise<any> {
    const res = await http.get(
      `api/services/app/Category/GetListProjectProvince`,
      {
        params: { countryId },
      }
    )
    const { result } = res.data
    return (result || []).filter((item) => {
      if (item !== null) {
        item.name = item.provinceName
        item.label = item.provinceName
        item.value = item.id
      } else {
        return
      }
      return item
    })
  }

  public async getProjectDistricts(provinceId): Promise<any> {
    const res = await http.get(
      `api/services/app/Category/GetListProjectDistrict`,
      {
        params: { provinceId },
      }
    )
    const { result } = res.data
    return (result || []).filter((item) => {
      if (item !== null) {
        item.name = item?.districtName
        item.label = item?.districtName
        item.value = item?.id
      } else {
        return
      }
      return item
    })
  }
  public async getWards(params: any): Promise<any> {
    const res = await http.get("api/services/app/Category/GetListWards", {
      params,
    })
    const { result } = res.data
    return (result || []).map((item) => {
      item.name = item.wardName
      item.label = item.wardName
      item.value = item.id
      return item
    })
  }

  public async getDepartments(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/OrganizationUnit/GetOrganizationUnits",
      {
        ...params,
      }
    )
    const { result } = res.data
    return (result.items || []).map((item) => {
      item.name = item.displayName
      item.label = item.displayName
      item.value = item.id
      return item
    })
  }

  public async getIndustries(params: any): Promise<any> {
    const res = await http.get("api/services/app/Category/GetListIndustry", {
      ...params,
    })
    const { result } = res.data
    return (result || []).map((item) => {
      item.name = item.industryName
      return item
    })
  }

  public async getDocumentType(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListDocumentType",
      {
        params,
      }
    )
    const { result } = res.data
    return result || []
  }
  public async getOtherTypes(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListOtherCategory",
      {
        ...params,
      }
    )
    const { result } = res.data
    return result || []
  }

  public async getOpportunityCategories(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListOpportunityCategories",
      {
        params,
      }
    )
    const { result } = res.data
    return result
  }

  public async getAdvisoryStage(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListStageAdvisory",
      {
        params,
      }
    )
    const { result } = res.data
    return result
  }

  public async getCommercialStage(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListStageCommercial",
      { params }
    )
    const { result } = res.data
    return result
  }

  public async getAdvisoryDealStatus(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListDealStatusAdvisory",
      {
        params,
      }
    )
    const { result } = res.data
    return result
  }

  public async getCommercialDealStatus(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListDealStatusCommercial",
      {
        params,
      }
    )
    const { result } = res.data
    return result
  }

  public async getPositionLevels(params: any): Promise<any> {
    const res = await http.get("api/services/app/Category/GetListLevel", {
      params,
    })
    const { result } = res.data
    return (result || []).map((item) => {
      item.name = item.levelName
      return item
    })
  }

  public async getAssetClass(params: any): Promise<any> {
    const res = await http.get("api/services/app/Category/GetListAssetClass", {
      params,
    })
    const { result } = res.data
    return (result || []).map((item) => {
      item.name = item.assetClassName
      return item
    })
  }

  public async getInstructions(params: any): Promise<any> {
    const res = await http.get("api/services/app/Category/GetListInstruction", {
      params,
    })
    const { result } = res.data
    return (result || []).map((item) => {
      item.name = item.instructionName
      return item
    })
  }

  public async getExchangeRates(params: any): Promise<any> {
    const res = await http.get("api/Statistic/ExchangeRate", { params })
    const { result } = res.data

    const exchangeRates = {}
    Object.keys(result || {}).forEach((key) => {
      exchangeRates[key.toUpperCase()] = result[key]
    })

    return exchangeRates
  }

  // Project

  public async getClients(keyword): Promise<any> {
    const res = await http.get("api/services/app/Company/GetAll", {
      params: { keyword },
    })
    const result = (res.data.result?.items || []).map((item) => {
      return { id: item.id, label: item.businessName }
    })
    return result
  }
  public async getContacts(keyword): Promise<any> {
    const res = await http.get("api/services/app/Contact/GetAll", {
      params: { keyword },
    })
    const result = (res.data.result?.items || []).map((item) => {
      return { id: item.id, label: item.contactName }
    })
    return result
  }
  public async getInquiryTypes(keyword): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListListingCategory",
      { params: { keyword } }
    )
    const result = res.data.result || []
    return result
  }
  public async getInquirySourceAndStatus(): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListInquiryCategory"
    )
    const result = res.data.result || []
    return result
  }
  public async getRequiredAreaOption(params: any): Promise<any> {
    const res = await http.get(
      "api/Category/GetListFacilityRequirementCategories",
      { params }
    )
    const { result } = res.data

    return result
  }

  //PMH
  //Unit
  public async GetListUnitStatus(params: any): Promise<any> {
    const res = await http.get("/api/services/app/Category/GetListUnitStatus", {
      params,
    })
    const { result } = res.data

    return result
  }
  public async GetListUnitType(): Promise<any> {
    const res = await http.get("/api/services/app/Category/GetListUnitType", {})
    const { result } = res.data

    return result
  }

  public async GetListView(): Promise<any> {
    const res = await http.get("/api/services/app/Category/GetListView", {})
    const { result } = res.data

    return result
  }
  public async GetListCart(params?): Promise<any> {
    const res = await http.get("/api/services/app/Cart/GetList", { params })
    const { result } = res.data

    return result
  }
  public async GetListFacing() {
    const res = await http.get("/api/services/app/Category/GetListFacing", {})
    const { result } = res.data

    return result
  }
  public async GetListLeadSource(params: any): Promise<any> {
    const res = await http.get("api/services/app/Category/GetListLeadSource", {
      params,
    })
    const { result } = res.data

    return result
  }
  //Project
  public async GetListPropertyType(params: any): Promise<any> {
    const res = await http.get(
      "/api/services/app/Category/GetListPropertyType",
      {
        params,
      }
    )
    const { result } = res.data

    return result
  }

  public async getInquirySource(): Promise<any> {
    const res = await http.get("api/services/app/Category/GetListInquirySource")
    const result = res.data.result || []
    return result
  }
  public async getUnitServiceType(): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListInquiryServiceType"
    )
    const result = res.data.result || []
    return result
  }
  public async getListLAStatus(params: any): Promise<any> {
    const res = await http.get(
      "/api/services/app/Category/GetListLeaseAgreementStatus",
      {
        params,
      }
    )
    const { result } = res.data

    return result
  }
  public async getDepositsStatus(params: any): Promise<any> {
    const res = await http.get(
      "/api/services/app/Category/GetListLeaseAgreementStatus",
      {
        params,
      }
    )
    const { result } = res.data

    return result
  }
  public async getTaskStatus(): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListInquiryTaskStatus"
    )
    const result = res.data.result || []
    return result
  }

  public async getDepositRefundTypes(params: any): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListDepositRefundTypeType",
      {
        params,
      }
    )
    const { result } = res.data
    return result || []
  }

  public async getListAmendmentType(): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListAmendmentType",
      {}
    )
    const { result } = res.data
    return result || []
  }

  // master data
  public async GetListTownShip(params?: any): Promise<any> {
    const res = await http.get("/api/services/app/Township/GetList", { params })
    const { result } = res.data

    return result
  }
  public async getListProject(): Promise<any> {
    const res = await http.get("/api/services/app/Project/GetSimpleProject", {})
    const { result } = res.data

    return result
  }
  public async GetListTower(params?: any): Promise<any> {
    const res = await http.get("/api/services/app/Tower/GetList", {
      params,
    })
    const { result } = res.data

    return result
  }
  public async GetListUnitFacility(): Promise<any> {
    const res = await http.get("/api/services/app/UnitFacilities/GetList", {})
    const { result } = res.data

    return result
  }
  public async GetListUnitDesign(): Promise<any> {
    const res = await http.get("/api/services/app/UnitDesign/GetList", {})
    const { result } = res.data
    return result
  }
  public async GetListProjectFacility(): Promise<any> {
    const res = await http.get("/api/services/app/ProjectFacility/GetList", {})
    const { result } = res.data

    return result
  }
  public async getListEmployee(params?: any): Promise<any> {
    const res = await http.get("api/services/app/Employees/GetList", {
      params,
    })
    const result = res.data.result
    return result
  }
  public async GetListAgencyMaster(params?): Promise<any> {
    const res = await http.get(
      "/api/services/app/AgencyMasters/GetListAgencyMaster",
      { params }
    )
    const { result } = res.data

    return result
  }
  public async getListCartTemplate(params?: any): Promise<any> {
    const res = await http.get(
      "api/services/app/Notification/GetListCartTemplate",
      {
        params,
      }
    )
    const result = res.data.result?.map((i) => {
      return {
        id: i.id,
        label: i.templateName,
      }
    })
    return result
  }
  // CRM

  public async getListPotentialChannel(): Promise<any> {
    const res = await http.get(
      "api/services/app/Category/GetListPotentialChannel"
    )
    const result = res.data.result || []
    return result
  }
  public async getListBookingStatus(params?): Promise<any> {
    const res = await http.get(
      "/api/services/app/Category/GetListBookingStatus",
      { params }
    )
    const { result } = res.data

    return result
  }
  public async getListContractType(params?): Promise<any> {
    const res = await http.get("/api/services/app/ContractType/GetList", {
      params,
    })
    const { result } = res.data

    return result
  }
  public async getListPaymentProgress(params?): Promise<any> {
    const res = await http.get("/api/services/app/PaymentProgress/GetList", {
      params,
    })
    const { result } = res.data

    return result
  }

  public async getListWorkDay(params?): Promise<any> {
    const res = await http.get("/api/services/app/WorkSchedule/Get", {
      params,
    })
    const { result } = res.data

    return result
  }

  public async changeConfigWorkday(body: any): Promise<any> {
    const res = await http.put("api/services/app/WorkSchedule/Update", body)
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )

    return res.data
  }

  public async getAllHoliday(params?): Promise<PagedResultDto<any>> {
    const res = await http.get("/api/services/app/HolidayAndLeave/GetAll", {
      params,
    })

    return res.data.result
  }

  public async createOrUpdate(body: any): Promise<any> {
    const res = await http.post(
      "api/services/app/HolidayAndLeave/CreateOrUpdate",
      body
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("UPDATE_SUCCESSFULLY")
    )

    return res.data
  }
}
export default new AppDataService()
