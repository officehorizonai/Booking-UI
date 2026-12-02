class ForgotPasswordModel {
  emailAddress!: string
}

export class ResetPasswordModel {
  emailAddress!: string
  resetCode!: string
  password!: string
  sessionKey!: string
}

export default ForgotPasswordModel
