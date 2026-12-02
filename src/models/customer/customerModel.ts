import { AddressTypeEnum } from "@lib/enum"
import dayjs from "dayjs"

export class CustomerModel {
  id: any
  constructor() {
    this.id = undefined
  }

  public static assign(obj) {
    if (!obj) return undefined

    const newObj = Object.assign(new CustomerModel(), obj)

    newObj.birthDate = obj.birthDate ? dayjs(obj.birthDate) : null
    newObj.currentAddress = obj.customerAddresses?.find(
      (item) => item.addressType === AddressTypeEnum.CURRENT
    )
    newObj.permanentAddress = obj.customerAddresses?.find(
      (item) => item.addressType === AddressTypeEnum.PERMANENT
    )
    newObj.companyHeadQuarter = {
      address: obj.companyHeadQuarterAddress || "",
      countryId: obj.companyHeadQuarterCountryId || null,
      provinceId: obj.companyHeadQuarterProvinceId || null,
      districtId: obj.companyHeadQuarterDistrictId || null,
    }
    newObj.companyBilling = {
      address: obj.companyBillingAddress || "",
      countryId: obj.companyBillingCountryId || null,
      provinceId: obj.companyBillingProvinceId || null,
      districtId: obj.companyBillingDistrictId || null,
    }
    return newObj
  }

  public static assigns<T>(objs) {
    const results: any[] = []
    objs?.forEach((item) => results.push(this.assign(item)))
    return results
  }
}

export class CustomerUpdateModel {
  id: any
  constructor() {
    this.id = undefined
  }

  public static assign(obj) {
    if (!obj) return undefined

    const newObj = Object.assign(new CustomerUpdateModel(), obj)
    newObj.customerAddresses = [
      { addressType: AddressTypeEnum.CURRENT, ...obj.currentAddress },
      { addressType: AddressTypeEnum.PERMANENT, ...obj.permanentAddress },
    ]
    newObj.companyBillingAddress = obj.companyBilling?.address || ""
    newObj.companyBillingCountryId = obj.companyBilling?.countryId || null
    newObj.companyBillingProvinceId = obj.companyBilling?.provinceId || null
    newObj.companyBillingDistrictId = obj.companyBilling?.districtId || null

    newObj.companyHeadQuarterAddress = obj.companyHeadQuarter?.address || ""
    newObj.companyHeadQuarterCountryId =
      obj.companyHeadQuarter?.countryId || null
    newObj.companyHeadQuarterProvinceId =
      obj.companyHeadQuarter?.provinceId || null
    newObj.companyHeadQuarterDistrictId =
      obj.companyHeadQuarter?.districtId || null
    return newObj
  }

  public static assigns<T>(objs) {
    const results: any[] = []
    objs?.forEach((item) => results.push(this.assign(item)))
    return results
  }
}

export class CustomerForMergeModel {
  id: any
  constructor() {
    this.id = undefined
  }

  public static assign(obj) {
    if (!obj) return undefined

    const newObj = Object.assign(new CustomerForMergeModel(), obj)

    newObj.birthDate = obj.birthDate ? dayjs(obj.birthDate) : null
    newObj.currentAddress = obj.customerAddresses?.find(
      (item) => item.addressType === AddressTypeEnum.CURRENT
    )
    newObj.permanentAddress = obj.customerAddresses?.find(
      (item) => item.addressType === AddressTypeEnum.PERMANENT
    )
    newObj.primaryPhoneNumber = obj.customerPhoneNumbers?.find(
      (item) => item.isPrimary
    )?.phoneNumber

    newObj.primaryEmailAddress = obj.customerEmailAddresses?.find(
      (item) => item.isPrimary
    )?.emailAddress

    return newObj
  }

  public static assigns<T>(objs) {
    const results: any[] = []
    objs?.forEach((item) => results.push(this.assign(item)))
    return results
  }
}
