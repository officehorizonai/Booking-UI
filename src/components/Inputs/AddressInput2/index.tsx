import React, { useEffect, useState } from "react"
import { Col, Row, Select } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import { filterOptions, renderOptions } from "@lib/helper"
import appDataService from "@services/appDataService"
import { AddressModel } from "@models/common/addressModel"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import InputWithSuffix from "../InputWithSuffix"

const defaultValue: AddressModel = {
  address: "",
  addressVi: "",
  countryId: 232,
}

interface AddressProps {
  appDataStore?: AppDataStore
  value?: AddressModel
  onChange?: (value: AddressModel) => void
  disabled?: boolean
  hasAddressVi?: boolean
  isCreate?: boolean
}

const AddressInput2: React.FC<AddressProps> = ({
  value,
  onChange,
  disabled,
  hasAddressVi,
  appDataStore,
  isCreate = null,
}) => {
  const [provinces, setProvinces] = useState<any[]>([])
  const [districts, setDistricts] = useState<any[]>([])

  // ✅ thêm state đánh dấu user action
  const [userAction, setUserAction] = useState({
    country: false,
    province: false,
    district: false,
  })

  const address = value || defaultValue

  // Tạo suffix động từ district, province, country
  const countryName = (appDataStore?.nationality || []).find(
    (c: any) => c.id === address?.countryId
  )?.name
  const provinceName = (provinces || []).find(
    (p: any) => p.id === address?.provinceId
  )?.name
  const districtName = (districts || []).find(
    (d: any) => d.id === address?.districtId
  )?.name
  const suffixParts = [districtName, provinceName, countryName].filter(Boolean)
  const dynamicSuffix = suffixParts.length ? ` ${suffixParts.join(", ")}` : ""

  useEffect(() => {
    if (address.countryId) {
      initProvinces(address.countryId)
    }
  }, [address.countryId])

  useEffect(() => {
    if (address.provinceId) {
      initDistrict(address.provinceId)
    }
  }, [address.provinceId])

  const triggerChange = (updatedValue: AddressModel) => {
    if (onChange) onChange(updatedValue)
  }

  const initProvinces = async (countryId: number) => {
    const data = await appDataService.getProvinces(countryId)
    if (userAction?.country) {
      setProvinces(data.filter((d) => d.isDeprecated === false))
    } else {
      setProvinces(
        isCreate ? data.filter((d) => d.isDeprecated === false) : data
      )
    }
  }

  const initDistrict = async (provinceId: number) => {
    const data = await appDataService.getDistricts(provinceId)
    if (userAction?.province) {
      setDistricts(data.filter((d) => d.isDeprecated === false))
    } else {
      setDistricts(
        isCreate ? data.filter((d) => d.isDeprecated === false) : data
      )
    }
  }

  const changeCountry = async (countryId: number) => {
    // ✅ đánh dấu user chọn country
    setUserAction((prev) => ({ ...prev, country: true }))
    triggerChange({
      ...address,
      countryId,
      provinceId: undefined,
      districtId: undefined,
    })
    setProvinces([])
    setDistricts([])
  }

  const changeProvince = async (provinceId: number) => {
    // ✅ đánh dấu user chọn province
    setUserAction((prev) => ({ ...prev, province: true }))
    triggerChange({ ...address, provinceId, districtId: undefined })
    setDistricts([])
  }

  const changeDistrict = (districtId: number) => {
    // ✅ đánh dấu user chọn district
    setUserAction((prev) => ({ ...prev, district: true }))
    triggerChange({ ...address, districtId })
  }

  const onAddressChange = (value: string, key: "address" | "addressVi") => {
    triggerChange({ ...address, [key]: value })
  }

  // ✅ Có thể dùng userAction ở đâu đó, ví dụ debug:
  // useEffect(() => console.log("User action:", userAction), [userAction])

  return (
    <Row gutter={[8, 8]}>
      <Col sm={{ span: 8 }} xs={{ span: 24 }}>
        <Select
          style={{ width: "100%" }}
          disabled={disabled}
          value={address?.countryId}
          showSearch
          filterOption={filterOptions}
          onChange={changeCountry}
          placeholder={L("COUNTRY")}
        >
          {renderOptions(appDataStore?.nationality || [])}
        </Select>
      </Col>

      <Col sm={{ span: 8 }} xs={{ span: 24 }}>
        <Select
          style={{ width: "100%" }}
          disabled={disabled}
          value={address?.provinceId}
          showSearch
          filterOption={filterOptions}
          onChange={changeProvince}
          placeholder={L("PROVINCE_NEW")}
        >
          {renderOptions(provinces)}
        </Select>
      </Col>

      <Col sm={{ span: 8 }} xs={{ span: 24 }}>
        <Select
          style={{ width: "100%" }}
          allowClear
          disabled={disabled}
          value={address?.districtId}
          showSearch
          filterOption={filterOptions}
          onChange={changeDistrict}
          placeholder={L("DISTRICT_NEW")}
        >
          {renderOptions(districts)}
        </Select>
      </Col>
      <Col span={24}>
        <InputWithSuffix
          disabled={disabled}
          value={address?.address || ""}
          onChange={(e) => onAddressChange(e, "address")}
          placeholder={L("ADDRESS_PLACEHOLDER")}
          suffix={dynamicSuffix}
        />
      </Col>

      {hasAddressVi && (
        <Col span={24}>
          <InputWithSuffix
            disabled={disabled}
            value={address?.addressVi || ""}
            onChange={(e) => onAddressChange(e, "addressVi")}
            placeholder={L("ADDRESS_VI")}
            suffix={dynamicSuffix}
          />
        </Col>
      )}
    </Row>
  )
}

export default withRouter(inject(Stores.AppDataStore)(observer(AddressInput2)))
