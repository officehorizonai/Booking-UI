/* Address Input */
export interface IAddressModel {
  id?: number
  address?: string
  country?: string
  countryId?: number
  province?: string
  provinceId?: number
  district?: string
  districtId?: number
  isActive?: boolean
  latitude?: string
  longitude?: string
  isPrimary?: boolean
}

export class AddressModel implements IAddressModel {
  id?: number
  address: string
  addressVi: string
  country?: string
  countryId?: number
  province?: string
  provinceId?: number
  district?: string
  districtId?: number
  isActive?: boolean
  latitude?: string
  longitude?: string
  isPrimary?: boolean
  isDeprecated?: boolean
  administrativeUnitId?: number

  constructor(
    address?,
    addressVi?,
    countryId?,
    provinceId?,
    districtId?,
    isPrimary?
  ) {
    this.address = address || ""
    this.addressVi = addressVi || ""

    this.isActive = true
    this.countryId = countryId
    this.provinceId = provinceId
    this.districtId = districtId
    this.isPrimary = isPrimary
  }
}
