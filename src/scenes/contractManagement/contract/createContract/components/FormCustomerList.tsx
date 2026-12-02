import React, { useEffect, useState } from "react"
import { Button, Col, Form, Input, Row, Tabs } from "antd"
// import companyService from "@services/clientManagement/companyService";
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"
import FormInput from "@components/FormItem/FormInput"
import { L } from "@lib/abpUtility"
import FormSelect from "@components/FormItem/FormSelect"
import rules from "@utils/validation"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import _ from "lodash"
import FormSwitch from "@components/FormItem/FormSwitch"
import { CloseCircleOutlined, SignatureOutlined } from "@ant-design/icons"
import customerService from "@services/customer/customerService"
import { CustomerTypeEnum } from "@lib/enum"
import InputAddressBasic from "@components/Inputs/InputAddressBasic/InputAddressBasic"

interface IProps {
  values?: any
  appDataStore: AppDataStore
  disable: boolean
  key: any
  formRef: any
  name: any
  bookingInfo?: any
}

const FormCustomerList = inject(Stores.AppDataStore)(
  observer(({ disable, name = "customers", ...props }: IProps) => {
    const [listCustomer, setListCustomer] = useState<any>([])

    useEffect(() => {
      getListCustomer("")
    }, [])

    const getListCustomer = async (keyword) => {
      const users = await customerService.getAll({
        maxResultCount: 50,
        skipCount: 0,
        customerType: CustomerTypeEnum.INDIVIDUAL,
        keyword: keyword,
      })

      let listUser
      if (props.bookingInfo) {
        listUser = [
          ...users.items,
          ...props.bookingInfo?.customers.map((x) => x.customer),
        ]
      } else {
        listUser = [...users.items]
      }

      setListCustomer(listUser)
    }
    const handleSearchUser = _.debounce((keyword) => {
      getListCustomer(keyword)
    }, 200)

    const handlePrimaryChange = (index: number, checked: boolean) => {
      const customers = props.formRef
        ?.getFieldValue(name)
        .map((customer: any, i: number) => ({
          ...customer,
          isPrimary: i === index ? checked : false, // Chỉ cho phép 1 khách hàng là Primary
        }))

      props.formRef?.setFieldsValue({ [name]: customers })
    }

    const onSelectCustomer = (id, key) => {
      if (id) {
        const infoCustomer = listCustomer.find((x) => x.id === id)
        if (!infoCustomer) return
        props.formRef.setFieldValue(key, id)

        const fieldIndex = key[0]
        const currentValues =
          props.formRef.getFieldValue("contractCustomers") || []
        const newValues = [...currentValues]
        console.log("newValues", infoCustomer)
        newValues[fieldIndex] = {
          customerId: id,
          customerCode: id.toString(),
          customerName: infoCustomer.fullName,
          isCompanyClient: false,
          isInContract: false,
          isVietnamOwnerLand: false,
          isReceiveNotification: false,
          isSignLongContract: false,
        }

        props.formRef.setFieldsValue({
          contractCustomers: newValues,
        })
      }
    }

    return (
      <Row gutter={[8, 8]}>
        <Col span={24}>
          <Form.List name="contractCustomers">
            {(fields, { add, remove }) => (
              <Tabs
                tabBarExtraContent={
                  <>
                    <Button type="primary" onClick={() => add()}>
                      {L("ADD_CUSTOMER")}
                    </Button>
                  </>
                }
              >
                {fields.map((field, index) => {
                  const customerName =
                    props.formRef?.getFieldValue([name, index, "fullName"]) ||
                    `Khách hàng ${index + 1}`

                  const isPrimary = props.formRef?.getFieldValue([
                    name,
                    index,
                    "isInContract",
                  ])

                  return (
                    <Tabs.TabPane
                      key={field.key}
                      tab={
                        <div className="flex gap-2">
                          <span>{customerName}</span>
                          {isPrimary && <SignatureOutlined />}
                          {index > 0 && (
                            <CloseCircleOutlined
                              onClick={() => remove(field.name)}
                            />
                          )}
                        </div>
                      }
                    >
                      <Row gutter={[8, 0]}>
                        <Col sm={{ span: 6 }}>
                          <FormSelect
                            options={listCustomer.map((item) => ({
                              label: item?.fullName,
                              value: item.id,
                            }))}
                            onSearch={handleSearchUser}
                            disabled={disable}
                            rule={[...rules.required]}
                            label={L("CUSTOMER_DETAIL_KHACH_HANG_TEN")}
                            name={[field.name, "customerId"]}
                            onChange={(val) =>
                              onSelectCustomer(val, [field.name, "customerId"])
                            }
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <Row gutter={[4, 4]}>
                            <Col span={8}>
                              <FormInput
                                rules={rules.required}
                                disabled={true}
                                label={L("CUSTOMER_DETAIL_MA_KHACH_HANG")}
                                name={[field.name, "customerCode"]}
                              />
                            </Col>

                            <Col span={16}>
                              <FormInput
                                rules={rules.required}
                                label={L(" ")}
                                name={[field.name, "customerName"]}
                              />
                            </Col>
                          </Row>
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <Form.Item
                            label={L("CUSTOMER_DETAIL_SDT_KH")}
                            name={[field.name, "customerPhone"]}
                            rules={[...rules.phoneNumber, ...rules.required]}
                          >
                            <Input disabled={disable} />
                          </Form.Item>
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <Form.Item
                            label={L("CUSTOMER_DETAIL_EMAIL_KH")}
                            name={[field.name, "customerEmail"]}
                            rules={[...rules.emailAddress]}
                          >
                            <Input disabled={disable} />
                          </Form.Item>
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            label={L("CUSTOMER_DETAIL_CCCD_KH")}
                            name={[field.name, "identifierCardNumber"]}
                            disabled={disable}
                            rules={rules.required}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            label={L("CUSTOMER_DETAIL_NOI_CAP_CCCD")}
                            name={[field.name, "idIssuedPlace"]}
                            disabled={disable}
                            rules={rules.required}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormDatePicker
                            label={L("CUSTOMER_DETAIL_NGAY_CAP_CCCD")}
                            name={[field.name, "idIssuedDate"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            label={L("CUSTOMER_DETAIL_NOI_CAP_MA_SO_THUE")}
                            name={[field.name, "taxCode"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 24 }}>
                          <InputAddressBasic
                            rules={rules.required}
                            keyCountry={[field.name, "permanentCountryId"]}
                            // titleFormCountry={L(
                            //   "CONTRACT_CREATE_ADDRESS_THUONG_TRU_QUOC_GIA"
                            // )}
                            keyProvince={[field.name, "permanentProvinceId"]}
                            // titleFormProvince={L(
                            //   "CONTRACT_CREATE_ADDRESS_THUONG_TRU_TINH_THANH_PHO"
                            // )}
                            keyDistrict={[field.name, "permanentDistrictId"]}
                            // titleFormDistrict={L(
                            //   "CONTRACT_CREATE_ADDRESS_THUONG_TRU_QUAN_HUYEN"
                            // )}
                            keyAddress={[field.name, "permanentAddress"]}
                            titleFormAddress={L(
                              "CONTRACT_CREATE_ADDRESS_THUONG_TRU_DIA_CHI"
                            )}
                          />
                        </Col>
                        <Col sm={{ span: 24 }}>
                          <InputAddressBasic
                            keyCountry={[field.name, "contactCountryId"]}
                            // titleFormCountry={L(
                            //   "CONTRACT_CREATE_ADDRESS_THUONG_TRU_QUOC_GIA"
                            // )}
                            keyProvince={[field.name, "contactProvinceId"]}
                            // titleFormProvince={L(
                            //   "CONTRACT_CREATE_ADDRESS_THUONG_TRU_TINH_THANH_PHO"
                            // )}
                            keyDistrict={[field.name, "contactDistrictId"]}
                            // titleFormDistrict={L(
                            //   "CONTRACT_CREATE_ADDRESS_THUONG_TRU_QUAN_HUYEN"
                            // )}
                            keyAddress={[field.name, "contactAddress"]}
                            titleFormAddress={L(
                              "CONTRACT_CREATE_ADDRESS_DIA_CHI_LIEN_LAC"
                            )}
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormInput
                            label={L("CUSTOMER_DETAIL_TEN_NGUOI_LIEN_HE")}
                            name={[field.name, "contactPersonName"]}
                            disabled={disable}
                            rules={rules.normalText}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.phoneNumber}
                            label={L("CUSTOMER_DETAIL_SDT_NGUOI_LIEN_HE")}
                            name={[field.name, "contactPersonPhoneNumber"]}
                            disabled={disable}
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.emailAddress}
                            label={L("CUSTOMER_DETAIL_EMAIL_NGUOI_LIEN_HE")}
                            name={[field.name, "contactPersonEmail"]}
                            disabled={disable}
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormInput
                            label={L("CUSTOMER_DETAIL_MOI_QUAN_HE")}
                            name={[field.name, "relationship"]}
                            disabled={disable}
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.normalText}
                            label={L("CUSTOMER_DETAIL_TEN_TO_CHUC")}
                            name={[field.name, "organizationName"]}
                            disabled={disable}
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.normalText}
                            label={L("CUSTOMER_DETAIL_MA_SO_GCNDKDN")}
                            name={[field.name, "certificateNumber"]}
                            disabled={disable}
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.normalText}
                            label={L("CUSTOMER_DETAIL_TO_CHUC_NOI_CAP")}
                            name={[field.name, "certificateIssuedBy"]}
                            disabled={disable}
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormDatePicker
                            label={L("CUSTOMER_DETAIL_TO_CHUC_NGAY_CAP")}
                            name={[field.name, "certificateIssuedDate"]}
                            disabled={disable}
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.normalTextX2}
                            label={L("CUSTOMER_DETAIL_DIA_CHI_TO_CHUC")}
                            name={[field.name, "organizationAddress"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.phoneNumber}
                            label={L("CUSTOMER_DETAIL_PHONE_TO_CHUC")}
                            name={[field.name, "organizationPhone"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.normalText}
                            label={L("CUSTOMER_DETAIL_FAX_TO_CHUC")}
                            name={[field.name, "organizationFax"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.normalText}
                            label={L("CUSTOMER_DETAIL_MST_TO_CHUC")}
                            name={[field.name, "organizationTaxCode"]}
                            disabled={disable}
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormSwitch
                            allowMargin={false}
                            label={L("BOOKING_DETAIL_CUSTOMER_COMPANY_CLIENT")}
                            name={[field.name, "isCompanyClient"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormSwitch
                            allowMargin={false}
                            label={L("BOOKING_DETAIL_CUSTOMER_IS_IN_CONTRACT")}
                            name={[field.name, "isInContract"]}
                            disabled={disable}
                            onChange={(checked) =>
                              handlePrimaryChange(index, checked)
                            }
                          />
                        </Col>

                        <Col sm={{ span: 6 }}>
                          <FormSwitch
                            allowMargin={false}
                            label={L(
                              "BOOKING_DETAIL_CUSTOMER_VIET_NAM_OWNER_LAND"
                            )}
                            name={[field.name, "isVietnamOwnerLand"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormSwitch
                            allowMargin={false}
                            label={L(
                              "BOOKING_DETAIL_CUSTOMER_IS_RECEIVE_NOTIFICATION"
                            )}
                            name={[field.name, "isReceiveNotification"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 24 }}>
                          <FormSwitch
                            allowMargin={false}
                            label={L(
                              "BOOKING_DETAIL_CUSTOMER_SIGN_LONG_CONTRACT"
                            )}
                            name={[field.name, "isSignLongContract"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col span={24} className="py-2">
                          <span
                            style={{
                              color: "#AC9D64",
                              fontSize: 15,
                              fontWeight: 600,
                            }}
                          >
                            {L("CONTRACT_BOOKING_INFO_THONG_TIN_NGAN_HANG")}
                          </span>
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={[...rules.normalText, ...rules.required]}
                            label={L(
                              "CUSTOMER_DETAIL_NGAN_HANG_NGUOI_HUONG_THU"
                            )}
                            name={[field.name, "beneficiary"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={[...rules.sortText, ...rules.required]}
                            label={L("CUSTOMER_DETAIL_NGAN_HANG_SO_TAI_KHOAN")}
                            name={[field.name, "bankNumber"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={[...rules.normalText, ...rules.required]}
                            label={L("CUSTOMER_DETAIL_NGAN_HANG_TEN_NGAN_HANG")}
                            name={[field.name, "bankName"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 6 }}>
                          <FormInput
                            rules={rules.normalText}
                            label={L("CUSTOMER_DETAIL_NGAN_HANG_SWIFT_CODE")}
                            name={[field.name, "bankSwiftCode"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 12 }}>
                          <FormInput
                            rules={rules.normalText}
                            label={L("CUSTOMER_DETAIL_NGAN_HANG_CHI_NHANH")}
                            name={[field.name, "bankBranch"]}
                            disabled={disable}
                          />
                        </Col>
                        <Col sm={{ span: 12 }}>
                          <FormInput
                            rules={rules.normalText}
                            label={L("CUSTOMER_DETAIL_NGAN_HANG_DIA_CHI")}
                            name={[field.name, "bankAddress"]}
                            disabled={disable}
                          />
                        </Col>
                      </Row>
                    </Tabs.TabPane>
                  )
                })}
              </Tabs>
            )}
          </Form.List>
        </Col>
      </Row>
    )
  })
)

export default withRouter(FormCustomerList)
