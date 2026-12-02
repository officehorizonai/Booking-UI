/* Phones Input */
export interface IPhoneModel {
  id?: number
  phoneNumber: string
  phoneCode?: string
  countryId: number
  phoneTypeId: number
  isPrimary?: boolean
}

export class PhoneModel implements IPhoneModel {
  id?: number
  phoneNumber: string
  phoneCode?: string
  countryId: number
  phoneTypeId: number
  isPrimary?: boolean
  constructor(phoneNumber?, countryId?, phoneTypeId?, isPrimary?) {
    this.phoneNumber = phoneNumber
    this.countryId = countryId
    this.phoneTypeId = phoneTypeId
    this.isPrimary = isPrimary
  }
}
