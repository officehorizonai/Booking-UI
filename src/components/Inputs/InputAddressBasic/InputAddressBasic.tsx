import React, { useEffect, useState } from "react"
import { Col, Form, Input, Row, Select } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import { filterOptions, renderOptions } from "@lib/helper"
import appDataService from "@services/appDataService"
import { AddressModel } from "@models/common/addressModel"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import _ from "lodash"

const defaultValue: AddressModel = {
  address: "",
  addressVi: "",
  countryId: 232,
}

interface AddressProps {
  appDataStore?: AppDataStore
  value?: AddressModel // Giá trị từ Form.Item
  disabled?: boolean
  keyCountry: string
  keyProvince: string
  keyDistrict: string
  keyAddress: string
  titleFormCountry?: string
  titleFormProvince?: string
  titleFormDistrict?: string
  titleFormAddress?: string
  rules?: any[] // Các quy tắc xác thực cho Form.Item
}

const InputAddressBasic: React.FC<AddressProps> = ({
  rules = [],
  value,
  disabled = false,
  appDataStore,
  keyCountry,
  keyProvince,
  keyDistrict,
  keyAddress,
  titleFormCountry,
  titleFormProvince,
  titleFormDistrict,
  titleFormAddress,
}) => {
  const [provinces, setProvinces] = useState<any[]>([])
  const [districts, setDistricts] = useState<any[]>([])

  // Nếu value undefined, sử dụng giá trị mặc định
  const address = value || defaultValue

  useEffect(() => {
    if (address.countryId) {
      initProvinces(address.countryId)
    }
    if (address.provinceId) {
      initDistrict(address.provinceId)
    }
  }, [address.countryId, address.provinceId])

  const initProvinces = async (countryId: number) => {
    const data = await appDataService.getProvinces(countryId)
    setProvinces(data)
  }

  const initDistrict = async (provinceId: number) => {
    const data = await appDataService.getDistricts(provinceId)
    setDistricts(data)
  }

  const changeCountry = async (countryId: number) => {
    setProvinces([])
    setDistricts([])
    await initProvinces(countryId)
  }

  const changeProvince = async (provinceId: number) => {
    setDistricts([])
    await initDistrict(provinceId)
  }

  return (
    <Row gutter={[8, 16]}>
      <Col span={6}>
        <Form.Item
          name={keyCountry}
          label={titleFormCountry || L("COUNTRY")}
          rules={rules}
        >
          <Select
            getPopupContainer={(trigger) => trigger.parentNode}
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
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item
          name={keyProvince}
          label={titleFormProvince || L("PROVINCE")}
          rules={rules}
        >
          <Select
            getPopupContainer={(trigger) => trigger.parentNode}
            style={{ width: "100%" }}
            disabled={disabled}
            value={address?.provinceId}
            showSearch
            filterOption={filterOptions}
            onChange={changeProvince}
            placeholder={L("PROVINCE")}
          >
            {renderOptions(provinces)}
          </Select>
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item
          rules={rules}
          name={keyDistrict}
          label={titleFormDistrict || L("DISTRICT")}
        >
          <Select
            getPopupContainer={(trigger) => trigger.parentNode}
            style={{ width: "100%" }}
            allowClear
            disabled={disabled}
            value={address?.districtId}
            showSearch
            filterOption={filterOptions}
            placeholder={L("DISTRICT")}
          >
            {renderOptions(districts)}
          </Select>
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item
          rules={rules}
          name={keyAddress}
          label={titleFormAddress || L("ADDRESS")}
        >
          <Input
            disabled={disabled}
            value={address?.address || ""}
            placeholder={L("ADDRESS")}
          />
        </Form.Item>
      </Col>
    </Row>
  )
}

export default withRouter(
  inject(Stores.AppDataStore)(observer(InputAddressBasic))
)
