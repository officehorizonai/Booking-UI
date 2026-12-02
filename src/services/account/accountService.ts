import { L } from "@lib/abpUtility"
import { notifySuccess, notifyWarning } from "@lib/helper"
import ForgotPasswordModel, {
  ResetPasswordModel,
} from "../../models/account/ForgotPassword/forgotPasswordModel"
import http from "../httpService"
import { ChangePasswordInput } from "./dto/changePasswordInput"
import { IsTenantAvaibleInput } from "./dto/isTenantAvailableInput"
import IsTenantAvaibleOutput from "./dto/isTenantAvailableOutput"
import { RegisterInput } from "./dto/registerInput"
import { RegisterOutput } from "./dto/registerOutput"
import { ResetPasswordInput } from "./dto/resetPasswordInput"

class AccountService {
  public async isTenantAvailable(
    isTenantAvaibleInput: IsTenantAvaibleInput
  ): Promise<IsTenantAvaibleOutput> {
    const result = await http.post(
      "api/services/app/Account/IsTenantAvailable",
      isTenantAvaibleInput
    )
    return result.data.result
  }

  public async register(registerInput: RegisterInput): Promise<RegisterOutput> {
    const result = await http.post(
      "api/services/app/Account/Register",
      registerInput
    )
    return result.data.result
  }

  public async changePassword(body: ChangePasswordInput) {
    const result = await http.post("api/services/app/User/ChangePassword", body)
    return result.data.result
  }

  public async resetPassword(body: ResetPasswordInput) {
    const result = await http.post("api/services/app/User/ResetPassword", body)
    return result.data.result
  }

  public async adminResetPassword(body: ResetPasswordInput) {
    const result = await http.post(
      "api/services/app/Account/HardResetPassword",
      body
    )
    return result.data.result
  }

  public async forgotPassword(body: ForgotPasswordModel) {
    const result = await http.post(
      "api/services/app/Account/SendPasswordResetCode",
      body
    )
    return result.data.result
  }

  public async resetPasswordUser(body: ResetPasswordModel) {
    const result = await http.post(
      "api/services/app/Account/ResetPassword",
      body
    )
    return result.data.result
  }
  public async SendPasswordResetCode(body) {
    const result = await http.post(
      "api/services/app/Account/SendPasswordResetCode",
      body
    )

    if (result.data.result === null) {
      notifyWarning(L("USER_NOT_FOUND"), L("USER_NOT_FOUND_MESSAGE"))
    } else {
      await notifySuccess(L("SUCCESSFULLY"), L("SEND_PASSWORD_SUCCESSFULLY"))
    }
    return result.data.result
  }
  public async PhoneResetPassword(body) {
    const result = await http.post(
      "api/services/app/Account/PhoneResetPassword",
      body
    )
    return result.data.result
  }
}

export default new AccountService()
