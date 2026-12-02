import { moduleNames } from "@lib/appconst"
import fileService from "@services/common/fileService"
import type { PagedResultDto } from "@services/dto/pagedResultDto"
import projectMasterService from "@services/master-data/projectMasterService"
import { action, makeAutoObservable, observable } from "mobx"

class ProjectMasterStore {
  @observable isLoading!: boolean
  @observable tableData!: PagedResultDto<any>
  @observable detailData!: any
  @observable settingData!: any
  @observable townshipsForAdmin!: any

  constructor() {
    makeAutoObservable(this)
    this.tableData = { items: [], totalCount: 0 }
    this.townshipsForAdmin = []
  }

  @action
  async createOrUpdate(body: any, files?: any) {
    this.isLoading = true
    const result = await projectMasterService
      .createOrUpdate(body)
      .finally(() => {
        this.isLoading = false
      })
    this.detailData = result
    const { uniqueId } = result
    if (files && files.length && uniqueId) {
      files.forEach(async (file) => {
        if (file.originFileObj !== undefined) {
          const fileUpload = file.originFileObj
          await fileService.upload(moduleNames.project, uniqueId, fileUpload)
        }
      })
    }
  }

  @action
  async newMasterProject() {
    this.detailData = {
      id: 0,
    }
  }

  @action
  async active(id: number, isActive) {
    await projectMasterService.active(id, isActive)
  }

  @action
  async get(id: number) {
    this.isLoading = true
    const result = await projectMasterService
      .get(id)
      .finally(() => (this.isLoading = false))
    this.detailData = result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await projectMasterService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }

  @action async getListTownShip(params?: any) {
    this.townshipsForAdmin = await projectMasterService.GetListTownshipForAdmin(
      params
    )
  }

  @action
  async getProjectSetting(id: number) {
    const result = await projectMasterService.getProjectSetting(id)
    this.settingData = result
  }
  @action
  async createOrUpdateSettings(body: any) {
    await projectMasterService.createOrUpdateSettings(body)
  }
}

export default ProjectMasterStore
