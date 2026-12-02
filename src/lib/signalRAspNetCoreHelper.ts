import AppConsts, { AppConfiguration } from "./appconst"
import Util from "../utils/utils"

declare let abp: any

const SIGNALR_SCRIPT_PATH = "assets/abp.signalr-client-custom.js"

class SignalRAspNetCoreHelper {
  /**
   * Doc cookie tai thoi diem goi, de moi lan dung lai connection deu lay
   * token moi nhat. Khong dung duoc `accessTokenFactory` cua SignalR vi no
   * gui query param `access_token`, con backend doc `enc_auth_token`.
   */
  private getQs = () =>
    AppConsts.authorization.encrptedAuthTokenName +
    "=" +
    encodeURIComponent(
      abp.utils.getCookieValue(AppConsts.authorization.encrptedAuthTokenName)
    )

  initSignalR() {
    const scriptUrl = AppConfiguration.appBaseUrl + SIGNALR_SCRIPT_PATH

    // Goi lan thu hai se nap them mot the <script> va tao connection song song.
    if (
      abp.signalr?._scriptLoaded ||
      document.querySelector(`script[src="${scriptUrl}"]`)
    ) {
      return
    }

    const socketHub =
      AppConfiguration.socketHub || AppConfiguration.remoteServiceBaseUrl

    abp.signalr = {
      autoConnect: true,
      connect: undefined,
      hubs: undefined,
      getQs: this.getQs,
      remoteServiceBaseUrl: socketHub,
      url: "signalr",
      _scriptLoaded: true,
    }
    abp.booking = {
      on: undefined,
      autoConnect: true,
      connect: undefined,
      hubs: undefined,
      getQs: this.getQs,
      remoteServiceBaseUrl: socketHub,
      url: "signalr-hubs/booking",
    }

    Util.loadScript(scriptUrl)
  }
}
export default new SignalRAspNetCoreHelper()
