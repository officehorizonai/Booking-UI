import React, { useState, useEffect } from "react"

import { Col, Form, Row, Collapse } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
// import companyService from "@services/clientManagement/companyService";

import AppConsts, { fileTypeGroup } from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import TextArea from "antd/lib/input/TextArea"
import PhonesInput2 from "@components/Inputs/PhoneInput/PhoneInput2"
import withRouter from "@components/Layout/Router/withRouter"
import AddressInput2 from "@components/Inputs/AddressInput2"

import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormInput from "@components/FormItem/FormInput"
import {
  CustomerGenderEnum,
  CustomerGroupEnum,
  // CustomerTitleEnum,
  CustomerTypeEnum,
  FinacialCapacityEnum,
  getOptionsFromEnum,
  MaritalStatusEnum,
} from "@lib/enum"
import FormNumber from "@components/FormItem/FormNumber"
import _, { debounce } from "lodash"
import userService from "@services/administrator/user/userService"
import FormSelect from "@components/FormItem/FormSelect"
import agencyMasterService from "@services/agencyMaster/agencyMasterService"
import EmailsInput from "@components/Inputs/EmailsInput"
import ImageUpload from "@components/FileUpload/ImageUpload"

const { Panel } = Collapse
const { formHorizontalLayout } = AppConsts

const GENDERS = getOptionsFromEnum(CustomerGenderEnum)
// const honorifics = getOptionsFromEnum(CustomerTitleEnum)
const maritalStatus = getOptionsFromEnum(MaritalStatusEnum)
const customerType = getOptionsFromEnum(CustomerTypeEnum)
const groups = getOptionsFromEnum(CustomerGroupEnum)
const finacialCapacity = getOptionsFromEnum(FinacialCapacityEnum)

interface ICustomerFormProps {
  appDataStore: AppDataStore
  isEdit: boolean
  formRef: any
  visible: boolean
  detailData: any
}

const CompareCustomer = inject(Stores.AppDataStore)(
  observer((props: ICustomerFormProps) => {
    const [isShowFull, setIsShowFull] = useState(false)
    const [listUser, setListUser] = useState<any>([])
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([1])
    const [listAgencyMaster, setListAgencyMaster] = useState<any>([])
    useEffect(() => {
      props.appDataStore.getListPotentialChannel()
    }, [])
    const formRef = props.formRef
    useEffect(() => {
      if (props.visible) {
        initData()
        getStaff("")
        getAgencyMasters("")

        setActiveKeyCollapse([1])
      }
    }, [props.visible])

    const initData = () => {
      setIsShowFull(false)
    }

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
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
    const getStaff = async (keyword) => {
      const users = await userService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        isActive: true,
        keyword: keyword,
      })
      const lsitUser = [...users.items]

      lsitUser.map((i) => {
        return { id: i.id, name: i.name }
      })
      setListUser(lsitUser)
    }
    const handleSearchStaff = debounce((keyword) => {
      getStaff(keyword)
    }, 200)

    const {
      appDataStore: { nationality, sources, potentialChannel },
    } = props

    return (
      <Form
        layout="horizontal"
        ref={formRef}
        validateMessages={validateMessages}
        {...formHorizontalLayout}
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
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_OLD_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_FULL_NAME")}
                      name={["data", "fullName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={GENDERS}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_GENDER")}
                      name={["data", "gender"]}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_EMAIL_ADDRESS")}
                      name={["data", "customerEmailAddresses"]}
                    >
                      <EmailsInput disabled={!props.isEdit} />
                    </Form.Item>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_PHONE_NUMBER")}
                      name={["data", "customerPhoneNumbers"]}
                    >
                      <PhonesInput2
                        disableProps={!isShowFull}
                        disabled={!props.isEdit}
                      />
                    </Form.Item>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER")}
                      name={["data", "identifierCardNumber"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={nationality}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_NATIONALITY")}
                      name={["data", "nationalityId"]}
                    />
                  </Col>

                  {/* <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={honorifics}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_TITLE")}
                      name={["data", "title"]}
                    />
                  </Col> */}
                  <Col sm={{ span: 24 }}>
                    <FormDatePicker
                      label={L("CUSTOMER_DETAIL_BIRTHDATE")}
                      name={["data", "birthDate"]}
                      disabled={!props.isEdit}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={maritalStatus}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_MARITAL_STATUS")}
                      name={["data", "maritalStatus"]}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_RELATIONSHIP")}
                      name={["data", "relationship"]}
                      disabled={!props.isEdit}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_CARRER")}
                      name={["data", "carrer"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_CONTACT_NAME")}
                      name={["data", "contactName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormNumber
                      label={L("CUSTOMER_DETAIL_INCOME_PER_MONTH")}
                      name={["data", "incomePerMonth"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={finacialCapacity}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_FINACIAL_CAPACITY")}
                      name={["data", "finacialCapacity"]}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={sources}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_SOURCE")}
                      name={["data", "sourceId"]}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={customerType}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_CUSTOMER_TYPE")}
                      name={["data", "customerType"]}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_HOBBY")}
                      name={["data", "hobby"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_REQUIREMENT")}
                      name={["data", "requirement"]}
                      disabled={!props.isEdit}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={potentialChannel}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_POTENTIAL_CUSTOMER")}
                      name={["data", "potentialChannelId"]}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={groups}
                      disabled={!props.isEdit}
                      selectProps={{ mode: "multiple" }}
                      label={L("CUSTOMER_DETAIL_CUSTOMER_GROUP")}
                      name={["data", "customerGroups"]}
                    />
                  </Col>
                  <Col span={24}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_AVATAR")}
                      name={["data", "avatar"]}
                    >
                      <ImageUpload
                        parentId={props.detailData?.data?.avatarUniqueId}
                        maxFile={1}
                        disabled={!props.isEdit}
                        initFiles={props.detailData?.data?.avatar}
                        acceptedFileTypes={fileTypeGroup.images}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
              <Col sm={{ span: 12 }}>
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_NEW_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_FULL_NAME")}
                      name={["updateData", "fullName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={GENDERS}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_GENDER")}
                      name={["updateData", "gender"]}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_EMAIL_ADDRESS")}
                      name={["updateData", "customerEmailAddresses"]}
                    >
                      <EmailsInput disabled={!props.isEdit} />
                    </Form.Item>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_PHONE_NUMBER")}
                      name={["updateData", "customerPhoneNumbers"]}
                    >
                      <PhonesInput2
                        disableProps={!isShowFull}
                        disabled={!props.isEdit}
                      />
                    </Form.Item>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_INDENTIFIER_CARD_NUMBER")}
                      name={["updateData", "identifierCardNumber"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={nationality}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_NATIONALITY")}
                      name={["updateData", "nationalityId"]}
                    />
                  </Col>

                  {/* <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={honorifics}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_TITLE")}
                      name={["updateData", "title"]}
                    />
                  </Col> */}
                  <Col sm={{ span: 24 }}>
                    <FormDatePicker
                      label={L("CUSTOMER_DETAIL_BIRTHDATE")}
                      name={["updateData", "birthDate"]}
                      disabled={!props.isEdit}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={maritalStatus}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_MARITAL_STATUS")}
                      name={["updateData", "maritalStatus"]}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_RELATIONSHIP")}
                      name={["updateData", "relationship"]}
                      disabled={!props.isEdit}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_CARRER")}
                      name={["updateData", "carrer"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_CONTACT_NAME")}
                      name={["updateData", "contactName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormNumber
                      label={L("CUSTOMER_DETAIL_INCOME_PER_MONTH")}
                      name={["updateData", "incomePerMonth"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={finacialCapacity}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_FINACIAL_CAPACITY")}
                      name={["updateData", "finacialCapacity"]}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={sources}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_SOURCE")}
                      name={["updateData", "sourceId"]}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={customerType}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_CUSTOMER_TYPE")}
                      name={["updateData", "customerType"]}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_HOBBY")}
                      name={["updateData", "hobby"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_REQUIREMENT")}
                      name={["updateData", "requirement"]}
                      disabled={!props.isEdit}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={potentialChannel}
                      disabled={!props.isEdit}
                      label={L("CUSTOMER_DETAIL_POTENTIAL_CUSTOMER")}
                      name={["updateData", "potentialChannelId"]}
                    />
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      options={groups}
                      disabled={!props.isEdit}
                      selectProps={{ mode: "multiple" }}
                      label={L("CUSTOMER_DETAIL_CUSTOMER_GROUP")}
                      name={["updateData", "customerGroups"]}
                    />
                  </Col>
                  <Col span={24}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_AVATAR")}
                      name={["updateData", "avatar"]}
                    >
                      <ImageUpload
                        parentId={props.detailData?.updateData?.avatarUniqueId}
                        maxFile={1}
                        disabled={!props.isEdit}
                        initFiles={props.detailData?.updateData?.avatar}
                        acceptedFileTypes={fileTypeGroup.images}
                      />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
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
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_OLD_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_ADDRESS")}
                      name={["data", "permanentAddress"]}
                    >
                      <AddressInput2 disabled={!props.isEdit} />
                    </Form.Item>
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_CURRENT_RESIDENCE")}
                      name={["data", "currentAddress"]}
                    >
                      <AddressInput2 disabled={!props.isEdit} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
              <Col sm={{ span: 12 }}>
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_NEW_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_ADDRESS")}
                      name={["updateData", "permanentAddress"]}
                    >
                      <AddressInput2 disabled={!props.isEdit} />
                    </Form.Item>
                  </Col>

                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_CURRENT_RESIDENCE")}
                      name={["updateData", "currentAddress"]}
                    >
                      <AddressInput2 disabled={!props.isEdit} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Panel>
          <Panel
            forceRender
            key={3}
            header={<strong>{L("CUSTOMER_DETAIL_PANEL_COMPANY")}</strong>}
            className="collapse-panel-cusstom"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_OLD_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMPANY_NAME")}
                      name={["data", "companyName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_POSITION")}
                      name={["data", "position"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMPANY_ADDRESS")}
                      name={["data", "companyAddress"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMPANY_TAX_CODE")}
                      name={["data", "companyTaxCode"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                </Row>
              </Col>
              <Col sm={{ span: 12 }}>
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_NEW_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMPANY_NAME")}
                      name={["updateData", "companyName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_POSITION")}
                      name={["updateData", "position"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMPANY_ADDRESS")}
                      name={["updateData", "companyAddress"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMPANY_TAX_CODE")}
                      name={["updateData", "companyTaxCode"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                </Row>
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
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_OLD_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMMONLY_USED_BANK")}
                      name={["data", "commonlyUsedBankName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BENEFICIARY")}
                      name={["data", "beneficiary"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_NUMBER")}
                      name={["data", "bankNumber"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_NAME")}
                      name={["data", "bankName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_BRANCH")}
                      name={["data", "bankBranch"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_SWIFT_CODE")}
                      name={["data", "bankSwiftCode"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_ADDRESS")}
                      name={["data", "bankAddress"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                </Row>
              </Col>

              <Col sm={{ span: 12 }}>
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_NEW_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_COMMONLY_USED_BANK")}
                      name={["updateData", "commonlyUsedBankName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BENEFICIARY")}
                      name={["updateData", "beneficiary"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_NUMBER")}
                      name={["updateData", "bankNumber"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_NAME")}
                      name={["updateData", "bankName"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_BRANCH")}
                      name={["updateData", "bankBranch"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_SWIFT_CODE")}
                      name={["updateData", "bankSwiftCode"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormInput
                      label={L("CUSTOMER_DETAIL_BANK_ADDRESS")}
                      name={["updateData", "bankAddress"]}
                      disabled={!props.isEdit}
                    />
                  </Col>
                </Row>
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
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_OLD_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      label={L("BOOKING_DETAIL_AGENCY")}
                      name={["data", "agencyMasterId"]}
                      options={listAgencyMaster}
                      onSearch={handleSearchAgencyMasters}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      label={L("BOOKING_DETAIL_STAFF")}
                      name={["data", "consultantId"]}
                      options={listUser}
                      onSearch={handleSearchStaff}
                      disabled={!props.isEdit}
                    />
                  </Col>
                </Row>
              </Col>
              <Col sm={{ span: 12 }}>
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_NEW_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      label={L("BOOKING_DETAIL_AGENCY")}
                      name={["updateData", "agencyMasterId"]}
                      options={listAgencyMaster}
                      onSearch={handleSearchAgencyMasters}
                      disabled={!props.isEdit}
                    />
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <FormSelect
                      label={L("BOOKING_DETAIL_STAFF")}
                      name={["updateData", "consultantId"]}
                      options={listUser}
                      onSearch={handleSearchStaff}
                      disabled={!props.isEdit}
                    />
                  </Col>
                </Row>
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
              <Col sm={{ span: 12 }}>
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_OLD_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_NOTE")}
                      name={["data", "note"]}
                    >
                      <TextArea disabled={!props.isEdit} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>

              <Col sm={{ span: 12 }}>
                <Row gutter={[8, 0]}>
                  <Col sm={{ span: 24 }} offset={8} className="mb-2">
                    <strong className="text-muted">
                      {L("CUSTOMER_REQUEST_NEW_DATA")}
                    </strong>
                  </Col>
                  <Col sm={{ span: 24 }}>
                    <Form.Item
                      label={L("CUSTOMER_DETAIL_NOTE")}
                      name={["updateData", "note"]}
                    >
                      <TextArea disabled={!props.isEdit} />
                    </Form.Item>
                  </Col>
                </Row>
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(CompareCustomer)
