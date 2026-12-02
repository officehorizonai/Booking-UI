import AddressInput2 from "@components/Inputs/AddressInput2"
import PhonesInput2 from "@components/Inputs/PhoneInput/PhoneInput2"
import withRouter from "@components/Layout/Router/withRouter"
import { L, LError } from "@lib/abpUtility"
import AppConsts, { fileTypeGroup, moduleNames } from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import { Col, Collapse, Form, Popover, Row, Switch } from "antd"
import TextArea from "antd/lib/input/TextArea"
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"

import { InfoCircleOutlined } from "@ant-design/icons"
import ImageUpload from "@components/FileUpload/ImageUpload"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import FormNumber from "@components/FormItem/FormNumber"
import FormSelect from "@components/FormItem/FormSelect"
import EmailsInput from "@components/Inputs/EmailsInput"
import {
  AccountTypeEnum,
  AddressTypeEnum,
  CustomerGenderEnum,
  CustomerGroupEnum,
  FinacialCapacityEnum,
  getOptionsFromEnum,
  MaritalStatusEnum,
  TypeCustomerEnum,
} from "@lib/enum"
import { useIsMobile } from "@lib/helper"
import agencyMasterService from "@services/agencyMaster/agencyMasterService"
import CustomerStore from "@stores/customer/customerStore"
import rules from "@utils/validation"
import _ from "lodash"

const { Panel } = Collapse
const { formHorizontalLayout, formHorizontalLayout24, formVerticalLayout } =
  AppConsts

const GENDERS = getOptionsFromEnum(CustomerGenderEnum)
const maritalStatus = getOptionsFromEnum(MaritalStatusEnum)

const typeCustomers = getOptionsFromEnum(TypeCustomerEnum, "CUSTOMER_TYPE")
const groups = getOptionsFromEnum(CustomerGroupEnum)
const finacialCapacity = getOptionsFromEnum(FinacialCapacityEnum)

interface ICustomerFormProps {
  appDataStore: AppDataStore
  customerStore: CustomerStore
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
  detailData: any
  changeFile: (files?) => void
}

const CustomerInfo = inject(
  Stores.AppDataStore,
  Stores.CustomerStore
)(
  observer((props: ICustomerFormProps) => {
    const [isShowFull, setIsShowFull] = useState(false)
    const [listUser, setListUser] = useState<any>([])
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([1])
    const [listAgencyMaster, setListAgencyMaster] = useState<any>([])
    const [displayNames, setDisplayNames] = useState<any>([])
    const customerType = Form.useWatch("customerType", props.formRef) || null
    useEffect(() => {
      props.appDataStore.getListPotentialChannel()
    }, [])
    useEffect(() => {
      if (props.visible) {
        initData()

        getAgencyMasters("")
        props.customerStore.detailData?.agencyMasterId &&
          getStaff(props.customerStore.detailData?.agencyMasterId)
        setActiveKeyCollapse([1, 2])
      }
      if (!props.id) {
        getCurrentInfo()
      }
    }, [props.visible])
    const getCurrentInfo = async () => {
      if (userInfo?.ouCode === AccountTypeEnum.AGENCY) {
        const res = await agencyMasterService.getCurrent()
        setListUser([{ id: res?.userId, name: res?.fullName }])
        props.formRef.setFieldsValue({
          agencyMasterId: res?.id,
          consultantId: res?.userId,
        })
      }
    }
    const initData = () => {
      setIsShowFull(false)
    }

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }
    const copyDataToCopanyHeadQuarter = (isCopy: boolean) => {
      if (isCopy) {
        const companyBilling =
          props.formRef.getFieldValue("companyBilling") || {}

        props.formRef.setFieldValue(
          "companyHeadQuarter",
          Object.assign({}, companyBilling)
        )
      } else {
        // props.formRef.setFieldValue("companyHeadQuarter", {})
      }
    }

    const copyDataToCurrentAddress = (isCopy: boolean) => {
      if (isCopy) {
        const permanentAddress =
          props.formRef.getFieldValue("permanentAddress") || {}
        const { id, ...data } = permanentAddress

        props.formRef.setFieldValue(
          "currentAddress",
          Object.assign({}, { ...data, addressType: AddressTypeEnum.CURRENT })
        )
      } else {
        // props.formRef.setFieldValue("currentAddress", {})
      }
    }
    const getAgencyMasters = async (keyword) => {
      const res = await agencyMasterService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        isActive: true,
        keyword: keyword,
      })
      const list = [...res.items]?.map((i) => {
        return { id: i.id, name: i.name }
      })

      setListAgencyMaster(list)
    }
    const handleSearchAgencyMasters = _.debounce((keyword) => {
      getAgencyMasters(keyword)
    }, 200)
    const getStaff = async (agencyMasterId) => {
      if (agencyMasterId) {
        const res = await agencyMasterService.getAllUserByTradingFloorId({
          maxResultCount: 100,
          skipCount: 0,
          isActive: true,
          agencyMasterId: agencyMasterId,
        })
        const users = [...res.items]?.map((i) => {
          return { id: i.userId, name: i.user?.name }
        })
        setListUser(users)
      } else {
        setListUser([])
      }
    }
    const isMobile = useIsMobile()

    const userInfo = JSON.parse(abp.utils.getCookieValue("userInfo"))
    const isAdminStaff = userInfo?.ouCode === AccountTypeEnum.STAFF
    const {
      appDataStore: { nationality, sources, potentialChannel },
    } = props
    const buildDisplayName = () => {
      let firstName = props.formRef.getFieldValue("firstName") || ""
      let lastName = props.formRef.getFieldValue("lastName") || ""
      props.formRef.setFieldValue(["fullName"], undefined)
      if (firstName.length && lastName.length) {
        firstName = firstName.trim()
        lastName = lastName.trim()
        setDisplayNames([
          { value: `${firstName} ${lastName}` },
          { value: `${lastName} ${firstName}` },
        ])
        props.formRef.setFieldValue("fullName", `${firstName} ${lastName}`)
      }
    }
    return (
      <Form
        layout={`${isMobile ? "vertical" : "horizontal"}`}
        form={props.formRef}
        validateMessages={validateMessages}
        {...(isMobile ? formVerticalLayout : formHorizontalLayout)}
      >
        <Collapse
          bordered
          onChange={onCollapChange}
          activeKey={activeKeyCollapse}
        >
          <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L("CUSTOMER_DETAIL_PANEL_INFO")}</strong>}
            key={1}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_FIRST_NAME")}
                  placeholder={L("CUSTOMER_DETAIL_FIRST_NAME_PLACEHOLDER")}
                  name="firstName"
                  disabled={!props.isEdit}
                  onChange={(e) => {
                    props.formRef.setFieldValue(
                      "firstName",
                      e.target.value.toUpperCase()
                    )
                    buildDisplayName()
                  }}
                  rules={[{ required: true }, { max: 250 }]}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_LAST_NAME")}
                  placeholder={L("CUSTOMER_DETAIL_LAST_NAME_PLACEHOLDER")}
                  onChange={(e) => {
                    props.formRef.setFieldValue(
                      "lastName",
                      e.target.value.toUpperCase()
                    )
                    buildDisplayName()
                  }}
                  name="lastName"
                  disabled={!props.isEdit}
                  rules={[...rules.normalText, ...rules.required]}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={displayNames}
                  label={L("CUSTOMER_DETAIL_FULL_NAME")}
                  placeholder={L("CUSTOMER_DETAIL_FULL_NAME_PLACEHOLDER")}
                  name="fullName"
                  disabled={!props.isEdit}
                  showSearch={false}
                  rule={rules.required}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={typeCustomers}
                  label={L("CUSTOMER_DETAIL_TYPE_CUSTOMER")}
                  placeholder={L("CUSTOMER_DETAIL_TYPE_CUSTOMER")}
                  name="customerType"
                  disabled={!props.isEdit}
                  showSearch={false}
                  rule={rules.required}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  label={L("CUSTOMER_DETAIL_BIRTHDATE")}
                  placeholder={L("CUSTOMER_DETAIL_BIRTHDATE_PLACEHOLDER")}
                  name="birthDate"
                  rule={[...rules.required]}
                  disabled={!props.isEdit}
                  disabledDate={(current) =>
                    current && current > dayjs().endOf("day")
                  }
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={GENDERS}
                  rule={[...rules.required]}
                  disabled={!props.isEdit}
                  label={L("CUSTOMER_DETAIL_GENDER")}
                  placeholder={L("CUSTOMER_DETAIL_GENDER_PLACEHOLDER")}
                  name={"gender"}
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
                        <InfoCircleOutlined style={{ color: "#961212" }} />
                      </Popover>
                    </div>
                  }
                  name="customerEmailAddresses"
                  rules={[...rules.arrayEmail, ...rules.unRequired]}
                >
                  <EmailsInput disabled={!props.isEdit} />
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
                        <InfoCircleOutlined style={{ color: "#961212" }} />
                      </Popover>
                    </div>
                  }
                  name="customerPhoneNumbers"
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
                    disableProps={!isShowFull}
                    disabled={!props.isEdit}
                  />
                </Form.Item>
              </Col>

              <Col sm={{ span: 12 }}>
                <FormInput
                  label={
                    <div>
                      <span>
                        {L("CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER")}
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
                              <span style={{ fontWeight: 600, marginLeft: 5 }}>
                                {L("CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER")}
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
                        <InfoCircleOutlined style={{ color: "#961212" }} />
                      </Popover>
                    </div>
                  }
                  placeholder={L(
                    "CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER_PLACEHOLDER"
                  )}
                  name="identifierCardNumber"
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
                      message: L("PLEASE_ENTER_UPPERCASE_AND_NO_SPACES"),
                    },
                    { max: 50 },
                  ]}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={nationality}
                  disabled={!props.isEdit}
                  label={L("CUSTOMER_DETAIL_NATIONALITY")}
                  name={"nationalityId"}
                  rule={[...rules.required]}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  label={L("CUSTOMER_DETAIL_ID_ISSUED_DATE")}
                  placeholder={L("CUSTOMER_DETAIL_ID_ISSUED_DATE_PLACEHOLDER")}
                  name="idIssuedDate"
                  disabled={!props.isEdit}
                  disabledDate={(current) =>
                    current && current > dayjs().endOf("day")
                  }
                  rule={[...rules.required]}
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
                  disabled={!props.isEdit}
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
                      <span>{L("CUSTOMER_DETAIL_ID_ISSUED_PLACE")}</span>{" "}
                      <Popover
                        content={
                          <div>
                            <span>
                              {L("CUSTOMER_DETAIL_ID_ISSUED_PLACE_HELP")}
                            </span>
                          </div>
                        }
                      >
                        <InfoCircleOutlined style={{ color: "#961212" }} />
                      </Popover>
                    </div>
                  }
                  name={"idIssuedPlace"}
                />
              </Col>

              {customerType === TypeCustomerEnum.COMPANY && (
                <>
                  <Col sm={{ span: 24 }}>
                    <div className="text-semi-bold">
                      {L("CUSTOMER_DETAIL_CUSTOMER_COMPANY_INFO")}
                    </div>
                  </Col>
                  <Col sm={{ span: 12 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMPANY_NAME")}
                      name="companyName"
                      rules={[...rules.normalText, ...rules.required]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 12 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMPANY_TAX_CODE")}
                      name="companyTaxCode"
                      rules={[...rules.normalText, ...rules.required]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 12 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_COMPANY_BILLING_ADDRESS")}
                      name="companyBilling"
                      rules={rules.address}
                    >
                      <AddressInput2
                        isCreate={!props.id ? true : false}
                        disabled={!props.isEdit}
                      />
                    </Form.Item>
                  </Col>
                  <Col sm={{ span: 12 }}>
                    <Form.Item
                      label={
                        <div className="flex column gap-2 mt-6">
                          <label>
                            {L("CUSTOMER_DETAIL_COMPANY_HEAD_QUARTER")}
                          </label>
                          <div className="flex center-items gap-1">
                            <Switch
                              disabled={!props.isEdit}
                              onChange={(val) =>
                                copyDataToCopanyHeadQuarter(val)
                              }
                              size="small"
                            />
                            {L("SAME_DATA_COMPANY_BILLING_ADDRESS")}
                          </div>
                        </div>
                      }
                      name="companyHeadQuarter"
                      rules={rules.address}
                    >
                      <AddressInput2
                        isCreate={!props.id ? true : false}
                        disabled={!props.isEdit}
                      />
                    </Form.Item>
                  </Col>
                </>
              )}
            </Row>
          </Panel>
          <Panel
            forceRender
            key={2}
            header={<strong>{L("CUSTOMER_DETAIL_PANEL_ADDRESS")}</strong>}
            className="collapse-panel-cusstom"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <Form.Item
                  label={
                    <div>
                      <span>{L("CUSTOMER_DETAIL_ADDRESS_PERMANENT")}</span>{" "}
                      <Popover
                        content={
                          <div>
                            <span className="d-flex">
                              <span>{L("CUSTOMER_DETAIL_ADDRESS_FIELD")}</span>
                              <span style={{ fontWeight: 600, marginLeft: 5 }}>
                                {L("CUSTOMER_DETAIL_ADDRESS_PERMANENT")}
                              </span>
                            </span>{" "}
                            <span>{L("CUSTOMER_DETAIL_ADDRESS_HELP")}</span>
                          </div>
                        }
                      >
                        <InfoCircleOutlined style={{ color: "#961212" }} />
                      </Popover>
                    </div>
                  }
                  name="permanentAddress"
                  rules={rules.address}
                >
                  <AddressInput2
                    isCreate={!props.id ? true : false}
                    disabled={!props.isEdit}
                  />
                </Form.Item>
              </Col>

              <Col sm={{ span: 12 }}>
                <Form.Item
                  label={
                    <div className="flex column gap-2 mt-6">
                      <div>
                        <span>{L("CUSTOMER_DETAIL_CURRENT_RESIDENCE")}</span>{" "}
                        <Popover
                          content={
                            <div>
                              <span className="d-flex">
                                <span>
                                  {L("CUSTOMER_DETAIL_CURRENT_RESIDENCE_FIELD")}
                                </span>
                                <span
                                  style={{ fontWeight: 600, marginLeft: 5 }}
                                >
                                  {L("CUSTOMER_DETAIL_CURRENT_RESIDENCE")}
                                </span>
                              </span>{" "}
                              <span>
                                {L("CUSTOMER_DETAIL_CURRENT_RESIDENCE_HELP")}
                              </span>
                            </div>
                          }
                        >
                          <InfoCircleOutlined style={{ color: "#961212" }} />
                        </Popover>
                      </div>
                      <div className="flex center-items gap-1">
                        <Switch
                          disabled={!props.isEdit}
                          onChange={(val) => copyDataToCurrentAddress(val)}
                          size="small"
                        />
                        {L("SAME_DATA_COMPANY_CURRENT_ADDRESS")}
                      </div>
                    </div>
                  }
                  name="currentAddress"
                  rules={rules.address}
                >
                  <AddressInput2
                    isCreate={!props.id ? true : false}
                    disabled={!props.isEdit}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
          <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L("CUSTOMER_DETAIL_MORE_INFO")}</strong>}
            key={7}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={maritalStatus}
                  disabled={!props.isEdit}
                  label={L("CUSTOMER_DETAIL_MARITAL_STATUS")}
                  name={"maritalStatus"}
                />
              </Col>
              {/* <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_RELATIONSHIP")}
                  name="relationship"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col> */}

              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_CARRER")}
                  name="carrer"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col>
              {/* <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_CONTACT_NAME")}
                  name="contactName"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col> */}

              <Col sm={{ span: 12 }}>
                <FormNumber
                  label={L("CUSTOMER_DETAIL_INCOME_PER_MONTH")}
                  name="incomePerMonth"
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={finacialCapacity}
                  disabled={!props.isEdit}
                  label={L("CUSTOMER_DETAIL_FINACIAL_CAPACITY")}
                  name={"finacialCapacity"}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={sources}
                  disabled={!props.isEdit}
                  label={L("CUSTOMER_DETAIL_SOURCE")}
                  name={"sourceId"}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_HOBBY")}
                  name="hobby"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_REQUIREMENT")}
                  name="requirement"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={potentialChannel}
                  disabled={!props.isEdit}
                  label={L("CUSTOMER_DETAIL_POTENTIAL_CUSTOMER")}
                  name={"potentialChannelId"}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={groups}
                  disabled={!props.isEdit}
                  selectProps={{ mode: "multiple" }}
                  label={L("CUSTOMER_DETAIL_CUSTOMER_GROUP")}
                  name={"customerGroups"}
                />
              </Col>
              <Col span={12}>
                <Form.Item label={L("CUSTOMER_DETAIL_AVATAR")} name="avatar">
                  <ImageUpload
                    parentId={props.detailData?.avatarUniqueId}
                    maxFile={1}
                    disabled={!props.isEdit}
                    changeFile={props.changeFile}
                    acceptedFileTypes={fileTypeGroup.images}
                    moduleName={moduleNames.customerAvatar}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Panel>

          <Panel
            forceRender
            key={4}
            header={<strong>{L("CUSTOMER_DETAIL_PANEL_BANK")}</strong>}
            className="collapse-panel-cusstom"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_COMMONLY_USED_BANK")}
                  name="commonlyUsedBankName"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_BENEFICIARY")}
                  name="beneficiary"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_BANK_NUMBER")}
                  name="bankNumber"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_BANK_NAME")}
                  name="bankName"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_BANK_BRANCH")}
                  name="bankBranch"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("CUSTOMER_DETAIL_BANK_SWIFT_CODE")}
                  name="bankSwiftCode"
                  rules={[...rules.normalText]}
                  disabled={!props.isEdit}
                />
              </Col>
            </Row>
          </Panel>

          <Panel
            forceRender
            key={6}
            header={<strong>{L("CUSTOMER_DETAIL_PANEL_AGENCY_MASTER")}</strong>}
            className="collapse-panel-cusstom"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("BOOKING_DETAIL_AGENCY")}
                  name="agencyMasterId"
                  options={listAgencyMaster}
                  onSearch={handleSearchAgencyMasters}
                  onChange={(value) => {
                    getStaff(value)
                  }}
                  disabled={!props.isEdit || !isAdminStaff}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("BOOKING_DETAIL_STAFF")}
                  name="consultantId"
                  options={listUser}
                  disabled={!props.isEdit || !isAdminStaff}
                />
              </Col>
            </Row>
          </Panel>

          <Panel
            forceRender
            key={5}
            header={<strong>{L("CUSTOMER_DETAIL_PANEL_NOTE")}</strong>}
            className="collapse-panel-cusstom"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("CUSTOMER_DETAIL_NOTE")}
                  {...formHorizontalLayout24}
                  name="note"
                  rules={rules.longText}
                >
                  <TextArea disabled={!props.isEdit} />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(CustomerInfo)
