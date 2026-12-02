import { useEffect, useState } from "react"

import { Button, Col, Form, Popover, Row, Switch, Tabs } from "antd"
// import companyService from "@services/clientManagement/companyService";
import {
  InfoCircleOutlined,
  PlusCircleOutlined,
  SignatureOutlined,
} from "@ant-design/icons"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import FormSwitch from "@components/FormItem/FormSwitch"
import AddressInput2 from "@components/Inputs/AddressInput2"
import EmailsInput from "@components/Inputs/EmailsInput"
import PhonesInput2 from "@components/Inputs/PhoneInput/PhoneInput2"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, LError } from "@lib/abpUtility"
import {
  AddressTypeEnum,
  CustomerGenderEnum,
  TypeCustomerEnum,
  // CustomerTitleEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { useWatch } from "antd/es/form/Form"
import { inject, observer } from "mobx-react"
import AddCustomerModal from "../addCustomerModal"
const typeCustomers = getOptionsFromEnum(TypeCustomerEnum, "CUSTOMER_TYPE")

const GENDERS = getOptionsFromEnum(CustomerGenderEnum)
// const honorifics = getOptionsFromEnum(CustomerTitleEnum, "HONORIFIC")

interface IProps {
  appDataStore: AppDataStore
  disable: boolean
  key: any
  form: any
  name: any
  detailData?: any
}

const PanelCustomerEdit = inject(Stores.AppDataStore)(
  observer(({ disable, name = "customers", detailData, ...props }: IProps) => {
    const listCustomers = useWatch(name, props.form)
    const loyaltyVoucherCode = detailData?.loyaltyVoucherCode
    const [viewMore, setViewMore] = useState<Record<number, boolean>>({})
    const [customerDisplayNames, setCustomerDisplayNames] = useState<
      Record<number, any[]>
    >({})
    const [modalAddCustomerVisible, setModalAddCustomerVisible] =
      useState<boolean>(false)

    const handleAddCustomer = () => {
      setModalAddCustomerVisible(true)
    }
    useEffect(() => {
      if (Array.isArray(listCustomers)) {
        const initialViewMore = listCustomers.reduce((acc, _, idx) => {
          acc[idx] = true
          return acc
        }, {} as Record<number, boolean>)
        setViewMore(initialViewMore)
      }
    }, [listCustomers])
    const onAddCustomers = (newCus: any) => {
      const currentCustomers = props.form?.getFieldValue(name) || []

      const updatedCustomers = [...currentCustomers, ...newCus]
      props.form?.setFieldsValue({ [name]: updatedCustomers })
    }

    const deleteCustomer = (index: number) => {
      modalConfirm({
        title: L("BOOKING_DETAIL_CONFIRM_DELETE_CUSTOMER"),
        content: L("BOOKING_DETAIL_CONFIRM_DELETE_CUSTOMER_CONFIRM"),
        onOk: () => {
          const currentCustomers = props.form?.getFieldValue(name) || []
          const updatedCustomers = currentCustomers.filter(
            (_: any, i: number) => i !== index
          )
          props.form?.setFieldsValue({ [name]: updatedCustomers })
        },
      })
    }
    const handlePrimaryChange = (index: number, checked: boolean) => {
      const customers = props.form
        ?.getFieldValue(name)
        .map((customer: any, i: number) => ({
          ...customer,
          isInContract: i === index ? checked : false, // Chỉ cho phép 1 khách hàng là Primary
        }))

      props.form?.setFieldsValue({ [name]: customers })
    }
    const toggleViewMore = (index: number) => {
      setViewMore((prev) => ({
        ...prev,
        [index]: !prev[index], // Toggle trạng thái của khách hàng
      }))
    }
    const copyDataToCopanyHHeadQuarter = (
      fieldIndex: number,
      checked: boolean
    ) => {
      if (checked) {
        const companyBilling = props.form.getFieldValue([
          name,
          fieldIndex,
          "customer",
          "companyBilling",
        ])
        if (companyBilling) {
          const { id, ...data } = companyBilling

          props.form.setFieldValue(
            [name, fieldIndex, "customer", "companyHeadQuarter"],
            { ...data }
          )
        }
      }
    }
    const copyDataToCurrentAddress = (fieldIndex: number, checked: boolean) => {
      if (checked) {
        const permanentAddress = props.form.getFieldValue([
          name,
          fieldIndex,
          "customer",
          "permanentAddress",
        ])
        if (permanentAddress) {
          const { id, ...data } = permanentAddress
          props.form.setFieldValue(
            [name, fieldIndex, "customer", "currentAddress"],
            { ...data, addressType: AddressTypeEnum.CURRENT }
          )
        }
      }
    }
    const buildDisplayName = (customerIndex: number) => {
      const customers = props.form.getFieldValue(name) || []
      const customer = customers[customerIndex]?.customer

      if (!customer) return

      const firstName = customer.firstName?.trim() || ""
      const lastName = customer.lastName?.trim() || ""

      // Clear fullName của field này khi firstName hoặc lastName thay đổi
      props.form.setFieldValue(
        [name, customerIndex, "customer", "fullName"],
        undefined
      )

      if (firstName.length && lastName.length) {
        const newDisplayNames = [
          {
            value: `${firstName} ${lastName}`,
            label: `${firstName} ${lastName}`,
          },
          {
            value: `${lastName} ${firstName}`,
            label: `${lastName} ${firstName}`,
          },
        ]

        setCustomerDisplayNames((prev) => ({
          ...prev,
          [customerIndex]: newDisplayNames,
        }))

        props.form.setFieldValue(
          [name, customerIndex, "customer", "fullName"],
          `${firstName} ${lastName}`
        )
      } else {
        // Xóa displayNames nếu không có firstName hoặc lastName
        setCustomerDisplayNames((prev) => {
          const newState = { ...prev }
          delete newState[customerIndex]
          return newState
        })
      }
    }
    const {
      appDataStore: { nationality },
    } = props
    return (
      <>
        <Form.List name={name}>
          {(fields) => (
            <Tabs
              className="tab-with-extra-content"
              tabBarExtraContent={
                <Button
                  type="text"
                  disabled={disable}
                  onClick={handleAddCustomer}
                  icon={<PlusCircleOutlined className="text-large" />}
                />
              }
            >
              {fields.map((field, index) => {
                const customerName =
                  listCustomers?.[index]?.customer?.fullName ||
                  `Khách hàng ${index + 1}`

                const isInContract = listCustomers?.[index]?.isInContract
                const type = listCustomers?.[index]?.customer?.customerType
                return (
                  <Tabs.TabPane
                    key={field.key}
                    forceRender
                    tab={
                      <div className="flex gap-2">
                        <span>{customerName}</span>
                        {isInContract && <SignatureOutlined />}
                      </div>
                    }
                  >
                    <Row gutter={[8, 0]}>
                      {listCustomers?.length > 1 && (
                        <Col sm={{ span: 24 }} className="text-right mb-2">
                          <Button
                            type="primary"
                            disabled={disable || !!isInContract}
                            onClick={() => {
                              deleteCustomer(field?.name)
                            }}
                          >
                            {L("BOOKING_DETAIL_BTN_DELETE_CUSTOMER")}
                          </Button>
                        </Col>
                      )}
                      <Col sm={{ span: 24 }}>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: 14,
                            marginBottom: 10,
                          }}
                        >
                          {L("CUSTOMER_DETAIL_PANEL_INFO")}
                        </div>
                      </Col>
                      <Col sm={{ span: 12 }}>
                        <FormSelect
                          options={typeCustomers}
                          label={L("CUSTOMER_DETAIL_TYPE_CUSTOMER")}
                          placeholder={L("CUSTOMER_DETAIL_TYPE_CUSTOMER")}
                          name={[field.name, "customer", "customerType"]}
                          disabled={disable}
                          showSearch={false}
                          rule={rules.required}
                        />
                      </Col>
                      <Col sm={{ span: 12 }} />
                      <Col sm={{ span: 12 }}>
                        <FormInput
                          label={L("CUSTOMER_DETAIL_FIRST_NAME")}
                          name={[field.name, "customer", "firstName"]}
                          disabled={disable}
                          onChange={() => buildDisplayName(field.name)}
                          rules={[...rules.normalText, ...rules.required]}
                        />
                      </Col>
                      <Col sm={{ span: 12 }} />
                      <Col sm={{ span: 12 }}>
                        <FormInput
                          label={L("CUSTOMER_DETAIL_LAST_NAME")}
                          name={[field.name, "customer", "lastName"]}
                          onChange={() => buildDisplayName(field.name)}
                          disabled={disable}
                          rules={[...rules.normalText, ...rules.required]}
                        />
                      </Col>

                      <Col sm={{ span: 12 }}>
                        <FormSelect
                          options={customerDisplayNames[field.name] || []}
                          label={L("CUSTOMER_DETAIL_FULL_NAME")}
                          name={[field.name, "customer", "fullName"]}
                          disabled={disable}
                          showSearch={false}
                          rule={rules.required}
                        />
                      </Col>
                      {/* <Col sm={{ span: 12 }}>
                        <FormSelect
                          options={honorifics}
                          disabled={disable}
                          name={[field.name, "customer", "title"]}
                          label={L("CUSTOMER_DETAIL_TITLE")}
                        />
                      </Col> */}
                      <Col sm={{ span: 12 }}>
                        <FormDatePicker
                          label={L("CUSTOMER_DETAIL_BIRTHDATE")}
                          name={[field.name, "customer", "birthDate"]}
                          rule={rules.required}
                          disabled={disable}
                        />
                      </Col>
                      <Col sm={{ span: 12 }}>
                        <FormSelect
                          options={GENDERS}
                          disabled={disable}
                          rule={rules.unRequired}
                          label={L("CUSTOMER_DETAIL_GENDER")}
                          name={[field.name, "customer", "gender"]}
                        />
                      </Col>

                      <Col sm={{ span: 12 }}>
                        <Form.Item
                          label={
                            <div>
                              {L("CUSTOMER_DETAIL_EMAIL_ADDRESS")}{" "}
                              <Popover
                                content={
                                  <div>
                                    <span>
                                      {L("CUSTOMER_DETAIL_EMAIL_ADDRESS_HELP")}
                                    </span>
                                  </div>
                                }
                              >
                                <InfoCircleOutlined
                                  style={{ color: "#961212" }}
                                />
                              </Popover>
                            </div>
                          }
                          name={[
                            field.name,
                            "customer",
                            "customerEmailAddresses",
                          ]}
                          rules={[
                            ...rules.arrayEmailRequired,
                            ...[
                              {
                                required: true,
                                message: LError(
                                  "REQUIRED_FIELD_{0}",
                                  L("CUSTOMER_DETAIL_EMAIL_ADDRESS")
                                ),
                              },
                            ],
                          ]}
                        >
                          <EmailsInput disabled={disable} />
                        </Form.Item>
                      </Col>
                      <Col sm={{ span: 12 }}>
                        <Form.Item
                          label={
                            <div>
                              <span>{L("CUSTOMER_DETAIL_PHONE_NUMBER")}</span>{" "}
                              <Popover
                                content={
                                  <div>
                                    <span>
                                      {L("CUSTOMER_DETAIL_PHONE_NUMBER_HELP")}
                                    </span>
                                  </div>
                                }
                              >
                                <InfoCircleOutlined
                                  style={{ color: "#961212" }}
                                />
                              </Popover>
                            </div>
                          }
                          name={[
                            field.name,
                            "customer",
                            "customerPhoneNumbers",
                          ]}
                          rules={[
                            ...rules.arrayPhone,
                            ...[
                              {
                                required: true,
                                message: LError(
                                  "REQUIRED_FIELD_{0}",
                                  L("CUSTOMER_DETAIL_PHONE_NUMBER")
                                ),
                              },
                            ],
                          ]}
                        >
                          <PhonesInput2
                            disabled={disable || (!!loyaltyVoucherCode && !!isInContract)}
                          />
                        </Form.Item>
                      </Col>
                      {/* COLLAPSE */}
                      {viewMore[index] && (
                        <>
                          <Col sm={{ span: 12 }}>
                            <FormInput
                              label={
                                <div>
                                  <span>
                                    {L(
                                      "CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER"
                                    )}
                                  </span>{" "}
                                  <Popover
                                    content={
                                      <div>
                                        <span className="d-flex">
                                          <span>
                                            {L(
                                              "CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER_FIELD"
                                            )}
                                          </span>
                                          <span
                                            style={{
                                              fontWeight: 600,
                                              marginLeft: 5,
                                            }}
                                          >
                                            {L(
                                              "CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER"
                                            )}
                                          </span>
                                        </span>{" "}
                                        <div>
                                          <div>
                                            {L(
                                              "CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER_HELP"
                                            )}
                                          </div>
                                          <ul>
                                            <li>
                                              {L(
                                                "CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER_HELP_ITEM_1"
                                              )}
                                            </li>
                                            <li>
                                              {L(
                                                "CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER_HELP_ITEM_2"
                                              )}
                                            </li>
                                          </ul>
                                        </div>
                                      </div>
                                    }
                                  >
                                    <InfoCircleOutlined
                                      style={{ color: "#961212" }}
                                    />
                                  </Popover>
                                </div>
                              }
                              placeholder={L(
                                "CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER_PLACEHOLDER"
                              )}
                              name={[
                                field.name,
                                "customer",
                                "identifierCardNumber",
                              ]}
                              rules={[
                                {
                                  required: true,
                                  message: LError(
                                    "REQUIRED_FIELD_{0}",
                                    L("CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER")
                                  ),
                                },
                                {
                                  pattern: /^[A-Z0-9]+$/,
                                  message: L(
                                    "PLEASE_ENTER_UPPERCASE_AND_NO_SPACES"
                                  ),
                                },
                                { max: 50 },
                              ]}
                              disabled={disable || (!!loyaltyVoucherCode && !!isInContract)}
                            />
                          </Col>

                          <Col sm={{ span: 12 }}>
                            <FormSelect
                              options={nationality}
                              rule={rules.required}
                              disabled={disable}
                              name={[field.name, "customer", "nationalityId"]}
                              label={L("CUSTOMER_DETAIL_NATIONALITY")}
                            />
                          </Col>
                          <Col sm={{ span: 12 }}>
                            <FormDatePicker
                              label={L("CUSTOMER_DETAIL_ID_ISSUED_DATE")}
                              name={[field.name, "customer", "idIssuedDate"]}
                              disabled={disable}
                              rule={rules.required}
                            />
                          </Col>

                          <Col sm={{ span: 12 }}>
                            <FormSelect
                              options={[
                                {
                                  value:
                                    "Cục Cảnh sát Quản Lý Hành Chính về Trật tự Xã Hội",
                                  label:
                                    "Cục Cảnh sát Quản Lý Hành Chính về Trật tự Xã Hội",
                                },
                                {
                                  value: "Bộ Công An",
                                  label: "Bộ Công An",
                                },
                                {
                                  value: "Cục Quản lý Xuất nhập cảnh",
                                  label: "Cục Quản lý Xuất nhập cảnh",
                                },
                              ]}
                              disabled={disable}
                              rule={[
                                ...[
                                  {
                                    required: true,
                                    message: LError(
                                      "REQUIRED_FIELD_{0}",
                                      L("CUSTOMER_DETAIL_ID_ISSUED_PLACE")
                                    ),
                                  },
                                ],
                              ]}
                              label={
                                <div>
                                  <span>
                                    {L("CUSTOMER_DETAIL_ID_ISSUED_PLACE")}
                                  </span>{" "}
                                  <Popover
                                    content={
                                      <div>
                                        <span>
                                          {L(
                                            "CUSTOMER_DETAIL_ID_ISSUED_PLACE_HELP"
                                          )}
                                        </span>
                                      </div>
                                    }
                                  >
                                    <InfoCircleOutlined
                                      style={{ color: "#961212" }}
                                    />
                                  </Popover>
                                </div>
                              }
                              name={[field.name, "customer", "idIssuedPlace"]}
                            />
                          </Col>
                          {type === TypeCustomerEnum.COMPANY && (
                            <>
                              <Col sm={{ span: 24 }}>
                                <div
                                  style={{
                                    fontWeight: 600,
                                    fontSize: 14,
                                    marginBottom: 10,
                                  }}
                                >
                                  {L("CUSTOMER_DETAIL_CUSTOMER_COMPANY_INFO")}
                                </div>
                              </Col>
                              <Col sm={{ span: 12 }}>
                                <FormInput
                                  label={L("CUSTOMER_DETAIL_COMPANY_NAME")}
                                  name={[field.name, "customer", "companyName"]}
                                  rules={[
                                    ...rules.normalText,
                                    ...rules.required,
                                  ]}
                                  disabled={disable}
                                />
                              </Col>

                              <Col sm={{ span: 12 }}>
                                <FormInput
                                  label={L("CUSTOMER_DETAIL_COMPANY_TAX_CODE")}
                                  name={[
                                    field.name,
                                    "customer",
                                    "companyTaxCode",
                                  ]}
                                  rules={[
                                    ...rules.normalText,
                                    ...rules.required,
                                  ]}
                                  disabled={disable}
                                />
                              </Col>
                              <Col sm={{ span: 12 }}>
                                <Form.Item
                                  label={L(
                                    "CUSTOMER_DETAIL_COMPANY_BILLING_ADDRESS"
                                  )}
                                  name={[
                                    field.name,
                                    "customer",
                                    "companyBilling",
                                  ]}
                                  rules={rules.address}
                                >
                                  <AddressInput2 disabled={disable} />
                                </Form.Item>
                              </Col>
                              <Col sm={{ span: 12 }}>
                                <Form.Item
                                  label={
                                    <div className="flex column gap-2 mt-6">
                                      <label>
                                        {L(
                                          "CUSTOMER_DETAIL_COMPANY_HEAD_QUARTER"
                                        )}
                                      </label>
                                      <div className="flex center-items gap-1">
                                        <Switch
                                          onChange={(val) =>
                                            copyDataToCopanyHHeadQuarter(
                                              field.name,
                                              val
                                            )
                                          }
                                          size="small"
                                        />
                                        {L("SAME_DATA_COMPANY_BILLING_ADDRESS")}
                                      </div>
                                    </div>
                                  }
                                  name={[
                                    field.name,
                                    "customer",
                                    "companyHeadQuarter",
                                  ]}
                                  rules={rules.address}
                                >
                                  <AddressInput2 disabled={disable} />
                                </Form.Item>
                              </Col>
                            </>
                          )}

                          <Col sm={{ span: 24 }}>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: 14,
                                marginBottom: 10,
                              }}
                            >
                              {L("CUSTOMER_DETAIL_PANEL_ADDRESS")}
                            </div>
                          </Col>
                          <Col sm={{ span: 12 }}>
                            <Form.Item
                              label={
                                <div>
                                  <span>
                                    {L("CUSTOMER_DETAIL_ADDRESS_PERMANENT")}
                                  </span>{" "}
                                  <Popover
                                    content={
                                      <div>
                                        <span className="d-flex">
                                          <span>
                                            {L("CUSTOMER_DETAIL_ADDRESS_FIELD")}
                                          </span>
                                          <span
                                            style={{
                                              fontWeight: 600,
                                              marginLeft: 5,
                                            }}
                                          >
                                            {L(
                                              "CUSTOMER_DETAIL_ADDRESS_PERMANENT"
                                            )}
                                          </span>
                                        </span>{" "}
                                        <span>
                                          {L("CUSTOMER_DETAIL_ADDRESS_HELP")}
                                        </span>
                                      </div>
                                    }
                                  >
                                    <InfoCircleOutlined
                                      style={{ color: "#961212" }}
                                    />
                                  </Popover>
                                </div>
                              }
                              rules={rules.address}
                              name={[
                                field.name,
                                "customer",
                                "permanentAddress",
                              ]}
                            >
                              <AddressInput2
                                isCreate={false}
                                disabled={disable}
                              />
                            </Form.Item>
                          </Col>

                          <Col sm={{ span: 12 }}>
                            <Form.Item
                              label={
                                <div className="flex column gap-2 mt-6">
                                  <div>
                                    <span>
                                      {L("CUSTOMER_DETAIL_CURRENT_RESIDENCE")}
                                    </span>{" "}
                                    <Popover
                                      content={
                                        <div>
                                          <span className="d-flex">
                                            <span>
                                              {L(
                                                "CUSTOMER_DETAIL_CURRENT_RESIDENCE_FIELD"
                                              )}
                                            </span>
                                            <span
                                              style={{
                                                fontWeight: 600,
                                                marginLeft: 5,
                                              }}
                                            >
                                              {L(
                                                "CUSTOMER_DETAIL_CURRENT_RESIDENCE"
                                              )}
                                            </span>
                                          </span>{" "}
                                          <span>
                                            {L(
                                              "CUSTOMER_DETAIL_CURRENT_RESIDENCE_HELP"
                                            )}
                                          </span>
                                        </div>
                                      }
                                    >
                                      <InfoCircleOutlined
                                        style={{ color: "#961212" }}
                                      />
                                    </Popover>
                                  </div>
                                  <div className="flex center-items gap-1">
                                    <Switch
                                      disabled={disable}
                                      onChange={(val) =>
                                        copyDataToCurrentAddress(
                                          field.name,
                                          val
                                        )
                                      }
                                      size="small"
                                    />
                                    {L("SAME_DATA_COMPANY_CURRENT_ADDRESS")}
                                  </div>
                                </div>
                              }
                              // rules={rules.unRequired}
                              rules={rules.address}
                              name={[field.name, "customer", "currentAddress"]}
                            >
                              <AddressInput2
                                isCreate={false}
                                disabled={disable}
                              />
                            </Form.Item>
                          </Col>
                        </>
                      )}

                      <Col span={24} style={{ textAlign: "center" }}>
                        <Button
                          type="link"
                          onClick={() => toggleViewMore(index)}
                        >
                          <span className="text-link">
                            {viewMore[index]
                              ? L("BOOKING_DETAIL_HIDDEN")
                              : L("BOOKING_DETAIL_VIEWMORE")}
                          </span>
                        </Button>
                      </Col>

                      <Col sm={{ span: 24 }}>
                        <strong className="text-primary">
                          {L("BOOKING_DETAIL_MORE_NOTE_INFO_2")}
                        </strong>
                </Col>
                      <Col sm={{ span: 12 }}>
                        <FormSwitch
                          label={L("BOOKING_DETAIL_CUSTOMER_IS_IN_CONTRACT")}
                          name={[field.name, "isInContract"]}
                          disabled={disable || !!loyaltyVoucherCode}
                          onChange={(checked) =>
                            handlePrimaryChange(index, checked)
                          }
                        />
                      </Col>
                    </Row>
                  </Tabs.TabPane>
                )
              })}
            </Tabs>
          )}
        </Form.List>
        <AddCustomerModal
          listCurrentCustomers={listCustomers}
          visible={modalAddCustomerVisible}
          onCancel={() => setModalAddCustomerVisible(false)}
          onOk={(newCus) => onAddCustomers(newCus)}
        />
      </>
    )
  })
)

export default withRouter(PanelCustomerEdit)
