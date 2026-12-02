import { GetCurrentLoginInformations } from "./dto/getCurrentLoginInformations"
import http from "../httpService"
import {
  AppSettingConfiguration,
  HostSettingConfiguration,
} from "@models/global"

declare let abp: any

class SessionService {
  public async getCurrentLoginInformations(): Promise<GetCurrentLoginInformations> {
    const result = await http.get(
      "api/services/app/Session/GetCurrentLoginInformations",
      {
        headers: {
          "Abp.TenantId": abp.multiTenancy.getTenantIdCookie(),
        },
      }
    )
    abp.utils.setCookieValue(
      "userInfo",
      JSON.stringify(result.data.result?.user),
      new Date(new Date().getTime() + 5 * 365 * 86400000) // 5 year
    )
    return result.data.result
  }

  public async getWebConfiguration(): Promise<AppSettingConfiguration> {
    const result = await http.get(
      "api/services/app/Configuration/GetWebConfiguration"
    )
    return AppSettingConfiguration.assign(result.data.result)
  }

  public async getHostSetting(): Promise<HostSettingConfiguration> {
    const result = await http.get(
      "api/services/app/HostSettings/GetAllSettings"
    )
    return result.data.result
  }
  public async changeHostSetting(body): Promise<HostSettingConfiguration> {
    const result = await http.put(
      "api/services/app/HostSettings/UpdateAllSettings",
      body
    )
    return result.data.result
  }

  public async updateUsername(body) {
    const result = await http.put(
      "api/services/app/Session/UpdatePhoneNumber",
      body
    )
    return result.data.result
  }
}

export default new SessionService()
