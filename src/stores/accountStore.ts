import { action, observable } from "mobx"

import AppConsts from "@lib/appconst"
import ForgotPasswordModel, {
  ResetPasswordModel,
} from "@models/account/ForgotPassword/forgotPasswordModel"
import tokenAuthService from "@services/tokenAuth/tokenAuthService"
import accountService from "../services/account/accountService"
import IsTenantAvaibleOutput from "../services/account/dto/isTenantAvailableOutput"

class AccountStore {
  @observable isLoading!: boolean
  @observable tenant: IsTenantAvaibleOutput = new IsTenantAvaibleOutput()
  @observable forgotPasswordModel: ForgotPasswordModel =
    new ForgotPasswordModel()
  @observable ownProjects: any = []
  @observable project: any = {}
  @observable sessionKey: string = ""

  get projectId() {
    return this.project?.id || 0
  }
  @action
  public isTenantAvailable = async (tenancyName: string) => {
    this.tenant = await accountService.isTenantAvailable({
      tenancyName: tenancyName,
    })
  }

  @action
  public async requestForgotPassword(model: ForgotPasswordModel) {
    this.isLoading = true
    const result = await accountService
      .forgotPassword(model)
      .catch((err) => {
        false
      })
      .finally(() => (this.isLoading = false))

    this.sessionKey = result
    return true
  }

  @action
  public async resetPassword(model: ResetPasswordModel) {
    let result = true
    this.isLoading = true
    await accountService
      .resetPasswordUser(model)
      .catch((err) => {
        result = false
      })
      .finally(() => (this.isLoading = false))

    return result
  }

  @action
  async getOwnProjects(params: any) {
    params.maxResultCount = 1000
    params.isActive = true
    params.sorting = "Name ASC"
  }

  @action
  async changeProject(project) {
    const result = await tokenAuthService
      .switchProject(project.id)
      .finally(() => (this.project = project))
    const tokenExpireDate = new Date(
      new Date().getTime() + 1000 * result.expireInSeconds
    )
    abp.auth.setToken(result.accessToken, tokenExpireDate)
    abp.utils.setCookieValue(
      AppConsts.authorization.encrptedAuthTokenName,
      result.encryptedAccessToken,
      tokenExpireDate,
      abp.appPath,
      undefined,
      { Secure: true }
    )
  }
}

export default AccountStore
