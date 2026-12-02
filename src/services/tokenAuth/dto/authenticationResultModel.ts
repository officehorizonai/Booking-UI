export interface AuthenticationResultModel {
  accessToken: string
  encryptedAccessToken: string
  expireInSeconds: number
  userId: number
  isOtpStep: boolean
  sessionKey: string
}
