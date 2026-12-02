import React, { useState, useEffect } from "react"

import { Col, Form, Row, Collapse } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import TextArea from "antd/lib/input/TextArea"
import withRouter from "@components/Layout/Router/withRouter"

import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import {
  CustomerGenderEnum,
  CustomerTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import _ from "lodash"
import FormSelect from "@components/FormItem/FormSelect"
import InquiryStore from "@stores/communication/inquiryStore"
import ContactStore from "@stores/clientManagement/contactStore"
import UnitStore from "@stores/projects/unitStore"
import FormInputDropdown from "@components/FormItem/FormInput/FormInputDropdown"
import customerService from "@services/customer/customerService"
import PhonesInput2 from "@components/Inputs/PhoneInput/PhoneInput2"
import FormRangeInput from "@components/FormItem/FormRangeInput"
import agencyMasterService from "@services/agencyMaster/agencyMasterService"
import projectService from "@services/projects/projectService"
import EmailsInput from "@components/Inputs/EmailsInput"

const { Panel } = Collapse
const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

const customerType = getOptionsFromEnum(CustomerTypeEnum)
const GENDERS = getOptionsFromEnum(CustomerGenderEnum)
const panelKeys = {
  inquiryInfo: "INQUIRY_DETAIL_PANEL_INQUIRY_INFO",
  customerInfo: "INQUIRY_DETAIL_PANEL_CUSTOMER_INFO",
  staffInfo: "INQUIRY_DETAIL_PANEL_STAFF_INFO",
}
interface IProps {
  appDataStore: AppDataStore
  inquiryStore: InquiryStore
  contactStore: ContactStore
  unitStore: UnitStore

  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
  detailData: any
}

const ContactDetail = inject(
  Stores.AppDataStore,
  Stores.InquiryStore,
  Stores.ContactStore,
  Stores.UnitStore
)(
  observer((props: IProps) => {
    const [listStaff, setListStaff] = useState<any>([])
    const [listProject, setListProject] = useState<any>([])
    const [listAgencyMaster, setListAgencyMaster] = useState<any>([])

    const [listCustomer, setListCustomer] = useState<any>([])

    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.customerInfo,
    ])
    const formRef = props.formRef

    useEffect(() => {
      props.appDataStore.GetListFacing()
    }, [])
    useEffect(() => {
      if (props.visible) {
        getAgencyMasters("")
        getProject("")
      }
    }, [props.visible])
    useEffect(() => {
      props.appDataStore.getInquirySubStage(
        props.inquiryStore.inquiryDetail?.statusId
      )
    }, [props.inquiryStore.inquiryDetail?.statusId])

    useEffect(() => {
      props.inquiryStore.inquiryDetail?.agencyMasterId &&
        getStaff(props.inquiryStore.inquiryDetail?.agencyMasterId)
    }, [props.inquiryStore.inquiryDetail?.agencyMasterId])

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }
    // project api
    const getProject = async (keyword, first?) => {
      const res = await projectService.getAll({
        pageSize: 10,
        keyword,
        isActive: true,
      })
      const newProjects = res.items.map((i) => {
        return { id: i.id, name: i.projectCode }
      })
      await setListProject(newProjects)
    }

    // staff api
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
        setListStaff(users)
      } else {
        setListStaff([])
      }
    }

    // agency master api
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

    // customer api
    const getCustomers = async (keyword) => {
      const users = await customerService.getAll({
        maxResultCount: 10,
        isActive: true,
        skipCount: 0,
        phoneNumber: keyword,
      })
      const lisCus = [...users.items]?.map((i) => {
        return {
          ...i,
          id: i.id,
          value: i.id,
          name: i.fullName,
          label: (
            <span>
              <strong>{i.fullName} </strong> -{" "}
              {
                i.customerPhoneNumbers?.find((item) => item.isPrimary)
                  ?.phoneNumber
              }{" "}
              -{" "}
              {
                i.customerEmailAddresses?.find((item) => item.isPrimary)
                  ?.emailAddress
              }
            </span>
          ),
        }
      })

      await setListCustomer(lisCus)
    }
    const handleSelectCustomer = (value, option) => {
      formRef.current?.setFieldValue("customer", option)
      formRef.current?.setFieldValue("customerId", value)
    }
    const handleSearchCustomers = _.debounce((keyword) => {
      getCustomers(keyword)
    }, 200)

    const findSubStage = async (id?) => {
      await props.appDataStore.getInquirySubStage(id)
    }
    const changeStage = async (id?) => {
      findSubStage(id)
      formRef.current?.resetFields(["statusDetailId"])
    }

    const {
      appDataStore: {
        sources,
        unitTypes,
        unitFacilities,
        facing,
        view,
        inquiryStatus,
        inquirySubStageByStage,
      },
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
            header={<strong>{L(panelKeys.customerInfo)}</strong>}
            key={panelKeys.customerInfo}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormInputDropdown
                  label={L("INQUIRY_DETAIL_SEARCH_PHONE_NUMBER")}
                  options={listCustomer}
                  onSearch={handleSearchCustomers}
                  onSelect={handleSelectCustomer}
                  name="findCustomer"
                  visible={props.visible}
                  placeholder={L(
                    "INQUIRY_DETAIL_INPUT_PHONE_NUMBER_TO_CHOOSE_CUSTOMER"
                  )}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }} style={{}}>
                <FormInput
                  label={L("INQUIRY_DETAIL_CUSTOMER_ID")}
                  name="customerId"
                  rules={rules.unRequired}
                  disabled
                />
              </Col>

              <Col sm={12}>
                <FormInput
                  label={L("CONTACT_NAME")}
                  name={["customer", "fullName"]}
                  rules={rules.normalText}
                  disabled
                />
              </Col>
              <Col sm={12}>
                <FormSelect
                  label={L("GENDER")}
                  name={["customer", "gender"]}
                  disabled
                  options={GENDERS}
                  rule={rules.required}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <Form.Item
                  label={L("CUSTOMER_DETAIL_PHONE_NUMBER")}
                  name={["customer", "customerPhoneNumbers"]}
                >
                  <PhonesInput2 disabled />
                </Form.Item>
              </Col>
              <Col sm={{ span: 12 }}>
                <Form.Item
                  label={L("CUSTOMER_DETAIL_EMAIL_ADDRESS")}
                  name={["customer", "customerEmailAddresses"]}
                  rules={[...rules.arrayEmail, ...rules.unRequired]}
                >
                  <EmailsInput disabled />
                </Form.Item>
              </Col>

              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("CUSTOMER_DETAIL_SOURCE")}
                  name={["customer", "sourceId"]}
                  options={sources}
                  disabled
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSelect
                  options={customerType}
                  disabled
                  rule={rules.required}
                  name={["customer", "customerType"]}
                  label={L("CUSTOMER_DETAIL_CUSTOMER_TYPE")}
                />
              </Col>
            </Row>
          </Panel>
          <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L(panelKeys.inquiryInfo)}</strong>}
            key={panelKeys.inquiryInfo}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormInput
                  disabled={!props.isEdit}
                  label={L("INQUIRY_DETAIL_INQUIRY_NAME")}
                  name="inquiryName"
                  rules={[...rules.required, ...rules.normalText]}
                />
              </Col>

              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("INQUIRY_DETAIL_PROJECT")}
                  name={"projectIds"}
                  selectProps={{ mode: "multiple" }}
                  options={listProject}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  disabled={!props.isEdit}
                  options={inquiryStatus}
                  label={L("INQUIRY_DETAIL_STATUS")}
                  name="statusId"
                  rule={[{ required: true }]}
                  onChange={(id) => changeStage(id)}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  disabled={!props.isEdit}
                  options={inquirySubStageByStage}
                  label={L("INQUIRY_DETAIL_DETAIL_STATUS")}
                  name="statusDetailId"
                  rule={[{ required: true }]}
                />
              </Col>

              <Col sm={{ span: 12, offset: 0 }}>
                <FormRangeInput
                  disabled={!props.isEdit}
                  label={L("INQUIRY_DETAIL_AREA_FROM_TO")}
                  name="fromSize"
                  seccondName="toSize"
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormRangeInput
                  disabled={!props.isEdit}
                  isCurrency
                  label={L("INQUIRY_DETAIL_BUDGET_FROM_TO")}
                  name="fromPrice"
                  seccondName="toPrice"
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  disabled={!props.isEdit}
                  options={unitTypes}
                  label={L("INQUIRY_DETAIL_UNIT_TYPE")}
                  selectProps={{ mode: "multiple" }}
                  name={["unitTypeIds"]}
                />
              </Col>

              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  disabled={!props.isEdit}
                  options={facing}
                  label={L("INQUIRY_DETAIL_FACING")}
                  name="facingIds"
                  selectProps={{ mode: "multiple" }}
                // rule={rules.req
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  disabled={!props.isEdit}
                  options={view}
                  label={L("INQUIRY_DETAIL_VIEW")}
                  name="viewIds"
                  selectProps={{ mode: "multiple" }}
                // rule={rules.req
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("UNIT_FACILITIES")}
                  disabled={!props.isEdit}
                  selectProps={{ mode: "multiple" }}
                  name={"unitFacilityIds"}
                  options={unitFacilities}
                />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <Form.Item
                  label={L("DESCRIPTION")}
                  {...formHorizontalLayout24}
                  name="description"
                >
                  <TextArea disabled={!props.isEdit} rows={3} />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
          <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L(panelKeys.staffInfo)}</strong>}
            key={panelKeys.staffInfo}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("INQUIRY_DETAIL_AGENCY")}
                  name="agencyMasterId"
                  rule={rules.required}
                  options={listAgencyMaster}
                  onSearch={handleSearchAgencyMasters}
                  disabled={!props.isEdit}
                  onChange={(value) => {
                    getStaff(value)
                  }}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("INQUIRY_DETAIL_STAFF")}
                  name="staffId"
                  rule={rules.required}
                  options={listStaff}
                  disabled={!props.isEdit}
                />
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(ContactDetail)
