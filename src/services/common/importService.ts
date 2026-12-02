import { ImportColumnModel } from "@models/common/importColumnModel"
import http from "../httpService"
import { notifySuccess, renderDateTime } from "@lib/helper"
import { LNotification } from "@lib/abpUtility"
import {
  getOptionsFromEnum,
  ModuleEnum,
  ModuleImportAndExportEnum,
} from "@lib/enum"
import { downloadFile } from "@lib/helperFile"
import dayjs from "dayjs"

const moduleEnumOptions = getOptionsFromEnum(ModuleEnum)
class ImportService {
  // Export
  public async getExportConfiguration(module: any): Promise<any[]> {
    const res = await http.get(
      "api/services/app/Import/GetExportConfiguration",
      { params: { module } }
    )
    return res.data.result
  }
  // Export by module
  public async exportUnit(params: any, payload: any): Promise<any> {
    const res = await http.post("api/Export/ExportUnitV2", [...payload], {
      params,
      responseType: "blob",
    })
    downloadFile(res.data, `unit_${dayjs().format("DDMMYYYY")}.xlsx`)
  }
  public async exportCustomer(params: any, payload: any): Promise<any> {
    const res = await http.post("api/Export/ExportCustomer", [...payload], {
      params,
      responseType: "blob",
    })
    downloadFile(res.data, `customer_${dayjs().format("DDMMYYYY")}.xlsx`)
  }
  public async exportUnitPricingApproval(params: any): Promise<any> {
    const res = await http.post(
      "api/Export/PricingApproval/ExportUnit",
      {},
      {
        params,
        responseType: "blob",
      }
    )
    downloadFile(res.data, `unit_${dayjs().format("DDMMYYYY")}.xlsx`)
  }
  // BOoking

  public async exportBooking(params: any, payload: any): Promise<any> {
    const res = await http.post("api/Export/ExportBooking", [...payload], {
      params,
      responseType: "blob",
    })
    downloadFile(res.data, `booking_${dayjs().format("DDMMYYYY")}.xlsx`)
  }
  // Template excel
  public async getTemplate(module: ModuleEnum): Promise<any> {
    const res = await http.get("api/Imports/GetTemplate", {
      params: { module },
      responseType: "blob",
    })
    const moduleName = moduleEnumOptions.find(
      (item) => item.value === module
    )?.label
    downloadFile(
      res.data,
      `Template${moduleName}_${dayjs().format("DDMMYYYY")}.xlsx`
    )
  }

  public async getTemplateWithModule(
    module: ModuleImportAndExportEnum
  ): Promise<any> {
    let url = ""
    switch (module) {
      case ModuleImportAndExportEnum.UNIT:
        url = "api/Imports/GetUnitTemplate"
        break
      case ModuleImportAndExportEnum.AGENCYMASTER: // sàn
        url = "api/Imports/GetAgencyMasterTemplate"
        break
      case ModuleImportAndExportEnum.EMPLOYEE:
        url = "api/Imports/GetEmployeeTemplate"
        break
      case ModuleImportAndExportEnum.CUSTOMER:
        url = "api/Imports/GetCustomerTemplate"
        break
      case ModuleImportAndExportEnum.NHAN_VIEN_SAN: // sàn
        url = "api/Imports/GetAgencyMasterUserTemplate"
        break
      case ModuleImportAndExportEnum.BOOKING:
        url = "api/Imports/GetBookingTemplate"
        break
      case ModuleImportAndExportEnum.BUDGET_WBS:
        url = "/api/Imports/GetBudgetWBSTemplate"
        break
      default:
      // code block
    }

    const res = await http.get(url, {
      responseType: "blob",
    })
    const moduleName = moduleEnumOptions.find(
      (item) => item.value === module
    )?.label
    downloadFile(
      res.data,
      `Template${moduleName}_${dayjs().format("DDMMYYYY")}.xlsx`
    )
  }

  public async importExcel(file, module: ModuleImportAndExportEnum) {
    const data = new FormData()
    data.append("file", file)
    let url = ""

    switch (module) {
      case ModuleImportAndExportEnum.UNIT:
        url = "api/Imports/ImportUnit"
        break
      case ModuleImportAndExportEnum.AGENCYMASTER:
        url = "api/Imports/ImportAgencyMaster"
        break
      case ModuleImportAndExportEnum.EMPLOYEE:
        url = "api/Imports/ImportEmployee"
        break
      case ModuleImportAndExportEnum.CUSTOMER:
        url = "api/Imports/ImportCustomer"
        break
      case ModuleImportAndExportEnum.NHAN_VIEN_SAN: // sàn
        url = "api/Imports/ImportAgencyMasterUser"
        break
      case ModuleImportAndExportEnum.BOOKING: // sàn
        url = "api/Imports/ImportBooking"
        break
      case ModuleImportAndExportEnum.BUDGET_WBS:
        url = "api/Imports/ImportBudgetWBS"
        break
      default:
      // code block
    }
    return await http.post(url, data, {
      headers: {
        "content-type": "multipart/form-data",
      },
    })
  }

  public async exportExcel(
    params: any,
    module: ModuleImportAndExportEnum
  ): Promise<any> {
    let url = ""
    switch (module) {
      case ModuleImportAndExportEnum.UNIT:
        url = "api/Export/ExportUnit"
        break
      case ModuleImportAndExportEnum.AGENCYMASTER:
        url = "api/Export/ExportAgencyMaster"
        break
      case ModuleImportAndExportEnum.EMPLOYEE:
        url = "api/Export/ExportStaffs"
        break
      case ModuleImportAndExportEnum.AGENT_FAKE_MODULE:
        url = "api/Export/ExportAgents"
        break
      case ModuleImportAndExportEnum.ALL_USER:
        url = "api/Export/ExportUsers"
        break
      default:
      // code block
    }
    const res = await http.get(url, {
      params,
      responseType: "blob",
    })
    const moduleName = moduleEnumOptions.find(
      (item) => item.value === module
    )?.label

    downloadFile(res.data, `DATA_${moduleName}_${renderDateTime(dayjs())}.xlsx`)
  }

  // Import
  public async getModelValidation(module: any): Promise<ImportColumnModel[]> {
    const res = await http.get("api/services/app/Import/GetModelValidation", {
      params: { module },
    })
    return res.data.result
  }
  public async import(body: any, module: ModuleEnum) {
    let url
    switch (module) {
      case ModuleEnum.UNIT:
        url = "api/services/app/Import/ImportUnit"
        break
      case ModuleEnum.CUSTOMER:
        url = "api/services/app/Import/ImportCustomer"
        break
      default:
      // code block
    }
    if (url) {
      const result = await http.post(url, body)
      notifySuccess(
        LNotification("SUCCESS"),
        LNotification("IMPORT_SUCCESSFULLY")
      )
      return result.data.result
    }
  }
}

export default new ImportService()
