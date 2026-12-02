/* Emails Input */
export interface IEmailModel {
  id?: number
  emailAddress: any
  isPrimary?: boolean
  isInvalid?: boolean
}

export class EmailModel implements IEmailModel {
  id?: number
  emailAddress: any
  isPrimary?: boolean
  isInvalid?: boolean
  constructor(emailAddress?, isPrimary?, isInvalid?) {
    this.emailAddress = emailAddress
    this.isPrimary = isPrimary
    this.isInvalid = isInvalid
  }
}
