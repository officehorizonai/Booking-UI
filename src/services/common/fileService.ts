import { AppConfiguration, moduleFile, moduleNames } from "@lib/appconst"
import { L, LNotification } from "../../lib/abpUtility"
import {
  notifyError,
  notifySuccess,
  prepareLinkQueryString,
} from "../../lib/helper"
import { FileModel } from "../../models/File"
import http, { getUploadBaseUrl } from "../httpService"

class FileService {
  public async upload(moduleName, uniqueId, files: any) {
    console.log("files", files)
    const data = new FormData()
    data.append("file", files)

    // (files || []).forEach((file, index) => {
    //   data.append('file' + index, file)
    // })

    // data.append('file', files[0])
    let url
    switch (moduleName) {
      case moduleNames.news:
        url = "api/Documents/UploadNews"
        break
      case moduleNames.company:
        url = "api/Documents/UploadCompanies"
        break
      case moduleNames.listing:
        url = "api/Documents/UploadListings"
        break
      case moduleNames.project:
        url = "api/Documents/UploadProjects"
        break
      case moduleNames.unit:
        url = "api/Documents/UploadUnits"
        break

      case moduleFile.projectFacility:
        url = "api/Documents/UploadProjectFacilityIcon"
        break

      case moduleFile.unitFacility:
        url = "api/Documents/UploadUnitFacilityIcon"
        break
      case moduleFile.unitDesign:
        url = "api/Documents/UploadUnitDesigns"
        break
      case moduleFile.unitType:
        url = "api/Documents/UploadUnitTypeIcon"
        break
      case moduleNames.customerAvatar:
        url = "api/Documents/UploadCustomerAvatar"
        break
      case moduleNames.TRADINGFLOOR:
        url = "api/Documents/UpdateAgencyMaster"
        break
      case moduleNames.CARTAVATAR:
        url = "api/Documents/UploadCartAvatar"
        break
      default:
      // code block
    }
    if (url) {
      const result = await http.post(url, data, {
        baseURL: getUploadBaseUrl(),
        headers: {
          "content-type": "multipart/form-data",
        },
        params: { uniqueId },
      })
      return result.data.result
    }
  }

  public async uploadDocument(moduleName, params, files: any) {
    const data = new FormData()
    data.append("file", files)
    // (files || []).forEach((file, index) => {
    //   data.append('file' + index, file)
    // })

    // data.append('file', files[0])
    let url
    switch (moduleName) {
      case moduleNames.news:
        url = "api/Documents/UploadNews"
        break
      case moduleNames.company:
        url = "api/Documents/UploadCompanies"
        break
      case moduleNames.listing:
        url = "api/Documents/UploadListings"
        break
      case moduleNames.project:
        url = "api/Documents/UploadProjects"
        break
      case moduleNames.logoProject:
        url = "api/Documents/UploadLogoProject"
        break
      case moduleNames.unit:
        url = "api/Documents/UploadUnits"
        break
      case moduleNames.contact:
        url = "api/Documents/UploadContacts"
        break
      case moduleNames.contract:
        url = "api/Documents/UploadContracts"
        break
      case moduleNames.inquiry:
        url = "api/Documents/UploadInquirys"
        break
      case moduleNames.mail:
        url = "api/Documents/UploadInquiryMail"
        break
      case moduleNames.tenant:
        url = "api/Documents/UploadDocumentTenant"
        break
      case moduleNames.TRADINGFLOOR:
        url = "api/Documents/UpdateAgencyMaster"
        break
      case moduleNames.PROFILE:
        url = "api/Documents/UploadProfile"
        break

      case moduleNames.customerAvatar:
        url = "api/Documents/UploadCustomerAvatar"
        break
      case moduleNames.customer:
        url = "api/Documents/UploadCustomers"
        break
      case moduleNames.CARTAVATAR:
        url = "api/Documents/UploadCartAvatar"
        break
      default:
      // code block
    }
    if (url) {
      const result = await http.post(url, data, {
        baseURL: getUploadBaseUrl(),
        headers: {
          "content-type": "multipart/form-data",
        },
        params,
      })
      notifySuccess(
        LNotification("SUCCESS"),
        LNotification("UPLOAD_DOCUMENT_SUCCESSFULLY")
      )
      return result.data.result
    }
  }
  public async get(uniqueId: string): Promise<FileModel[]> {
    if (!uniqueId) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }

    const res = await http.get("api/services/app/Documents/GetDocuments", {
      params: { uniqueId },
    })
    const result = res.data.result
    return FileModel.assigns(result || [])
  }

  public async delete(id): Promise<any> {
    if (!id) {
      notifyError(L("ERROR"), L("ENTITY_NOT_FOUND"))
    }

    const res = await http.delete("api/services/app/Documents/Delete", {
      params: { id },
    })
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("DELETE_SUCCESSFULLY")
    )
    return res.data.result
  }

  public async downloadTempFile({ fileName, fileType, fileToken }) {
    if (!fileName) {
      notifyError(L("ERROR"), L("FILE_NOT_FOUND"))
    }
    if (!fileToken) {
      notifyError(L("ERROR"), L("NOTIFICATION_DOWNLOAD_NEED_FILE_TOKEN"))
    }

    const url = prepareLinkQueryString(
      { fileName, fileType, fileToken },
      AppConfiguration.remoteServiceBaseUrl + "api/File/DownloadTempFile"
    )

    window.open(url, "_blank")
  }
  public async updateMainPhoto(moduleId, parentId, fileId): Promise<any> {
    if (!fileId) {
      notifyError(L("Error"), L("EntityNotFound"))
    }

    const res = await http.put(
      `api/AttachmentDocument/MarkMainPhoto/${moduleId}/${parentId}/${fileId}`
    )
    return res.data.result
  }
  public async update(file): Promise<any> {
    if (!file.id) {
      notifyError(L("Error"), L("EntityNotFound"))
    }

    const res = await http.post(
      `api/AttachmentDocument/UpdateFile/${file.id}`,
      file
    )
    notifySuccess(
      LNotification("SUCCESS"),
      LNotification("SAVING_SUCCESSFULLY")
    )

    return res.data.result
  }
  public async uploadImgProposal(uniqueId, formData) {
    const result = await http.post(`api/Documents/UploadProposals`, formData, {
      baseURL: getUploadBaseUrl(),
      headers: {
        "content-type": "multipart/form-data",
      },
      params: { uniqueId },
    })
    return result.data.result
  }

  public async getDocumentByModuleId(
    moduleId,
    parentId: string,
    type = "DOCUMENT"
  ): Promise<FileModel[]> {
    if (!parentId) {
      notifyError(L("Error"), L("EntityNotFound"))
    }

    // let res = await http.get(
    //   `api/AttachmentDocument/${moduleId}/${parentId}/${type}`
    // );
    // api/Documents/GetDocumentFile
    const res = await http.get("api/services/app/Documents/GetDocuments", {
      params: { uniqueId: parentId },
    })
    // const result = res.data.result.filter((item) => item.isActive);
    return FileModel.assigns(res.data.result || [])
  }

  public async getDocumentsByRequestId(id: any): Promise<any[]> {
    if (!id) {
      notifyError(L("Error"), L("EntityNotFound"))
    }
    const res = await http.get(
      "api/services/app/Documents/GetDocumentsByRequestId",
      {
        params: { id },
      }
    )
    return FileModel.assigns(res.data.result || [])
  }
  public async uploadDocumentWithModuleName(files, dataModel) {
    const formData = new FormData()
    ;(files || []).forEach((file) => {
      formData.append("files", file)
    })
    formData.append(`model`, JSON.stringify(dataModel))

    const result = await http.post("/api/Documents/UploadFileV1", formData, {
      baseURL: getUploadBaseUrl(),
      headers: {
        "content-type": "multipart/form-data",
      },
    })
    return result.data.result
  }
}

export default new FileService()
