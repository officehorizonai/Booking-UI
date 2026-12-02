import { action, makeAutoObservable, observable } from "mobx"

import importService from "@services/common/importService"
import { ModuleEnum, ModuleImportAndExportEnum } from "@lib/enum"
import {
  ExportConfigModel,
  ImportColumnModel,
} from "@models/common/importColumnModel"

class ImportStore {
  @observable isLoading!: boolean
  @observable listValidation!: ImportColumnModel[]
  @observable listExportConfiguration!: ExportConfigModel[]
  constructor() {
    makeAutoObservable(this)

    this.listValidation = []
  }
  @action
  async getExportConfiguration(module: ModuleEnum) {
    this.isLoading = true
    const result = await importService
      .getExportConfiguration(module)
      .finally(() => (this.isLoading = false))
    this.listExportConfiguration = result
    return result
  }

  @action
  async getModelValidation(module: ModuleEnum) {
    this.isLoading = true
    const result = await importService
      .getModelValidation(module)
      .finally(() => (this.isLoading = false))
    this.listValidation = result
    return result
  }

  @action
  async getTemplate(params: any) {
    this.isLoading = true
    await importService
      .getTemplate(params)
      .finally(() => (this.isLoading = false))
  }

  @action
  async getTemplateWithModule(params: any) {
    this.isLoading = true
    await importService
      .getTemplateWithModule(params)
      .finally(() => (this.isLoading = false))
  }

  @action
  async importExcel(file: any, module: ModuleImportAndExportEnum) {
    this.isLoading = true
    await importService
      .importExcel(file, module)
      .finally(() => (this.isLoading = false))
  }

  @action
  async exportExcel(params: any, module: ModuleImportAndExportEnum) {
    this.isLoading = true
    await importService
      .exportExcel(params, module)
      .finally(() => (this.isLoading = false))
  }

  // Export by module
  @action
  async exportUnit(params: any, payload: any) {
    this.isLoading = true
    await importService
      .exportUnit(params, payload)
      .finally(() => (this.isLoading = false))
  }
  @action
  async exportCustomer(params: any, payload: any) {
    this.isLoading = true
    await importService
      .exportCustomer(params, payload)
      .finally(() => (this.isLoading = false))
  }

  @action
  async exportBooking(params: any, payload: any) {
    this.isLoading = true
    await importService
      .exportBooking(params, payload)
      .finally(() => (this.isLoading = false))
  }

  @action
  async exportUnitPricingApproval(params: any) {
    this.isLoading = true
    await importService
      .exportUnitPricingApproval(params)
      .finally(() => (this.isLoading = false))
  }
}

export default ImportStore
