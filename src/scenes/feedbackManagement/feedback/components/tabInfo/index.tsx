import React, { useState, useEffect } from "react"

import { Col, Form, Row, Collapse } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppConsts, { moduleIds } from "@lib/appconst"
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
import FormInputDropdown from "@components/FormItem/FormInput/FormInputDropdown"
import customerService from "@services/customer/customerService"
import PhonesInput2 from "@components/Inputs/PhoneInput/PhoneInput2"
import WorkflowStore from "@stores/workflow/workflowStore"
import staffService from "@services/member/staff/staffService"

const { Panel } = Collapse
const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

const customerType = getOptionsFromEnum(CustomerTypeEnum)
const GENDERS = getOptionsFromEnum(CustomerGenderEnum)
const panelKeys = {
  inquiryInfo: "FEEDBACK_DETAIL_PANEL_FEEDBACK_INFO",
  customerInfo: "FEEDBACK_DETAIL_PANEL_CUSTOMER_INFO",
}
interface IProps {
  appDataStore: AppDataStore
  workflowStore: WorkflowStore
  workFlowId: any
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
  detailData: any
}

const FeedbackDetail = inject(
  Stores.AppDataStore,
  Stores.WorkflowStore
)(
  observer((props: IProps) => {
    const [listCustomer, setListCustomer] = useState<any>([])
    const [assigners, setAssigners] = useState<any>([])

    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.customerInfo,
    ])
    const formRef = props.formRef
    useEffect(() => {
      if (props.visible) {
        Promise.all([
          props.workflowStore.getListWfStatus(null, moduleIds.feedback),
          props.workflowStore.getListWfPriority(moduleIds.feedback),
          props.workflowStore.getListWfTracker(moduleIds.feedback),
          findEmployees(""),
        ])
      }
    }, [props.visible])

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }

    // customer api
    const getCustomers = async (keyword) => {
      const users = await customerService.getAll({
        maxResultCount: 10,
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
              - {i.emailAddress}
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

    const findEmployees = async (keyword) => {
      const assigners = await staffService.filterWfAssigner({
        keyword,
      })
      setAssigners(assigners)
    }

    const {
      appDataStore: { sources },
      workflowStore: { wfStatus, wfPriorities, wfTrackers },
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
                  label={L("FEEDBACK_DETAIL_SEARCH_PHONE_NUMBER")}
                  options={listCustomer}
                  onSearch={handleSearchCustomers}
                  onSelect={handleSelectCustomer}
                  name="findCustomer"
                  placeholder={L(
                    "FEEDBACK_DETAIL_INPUT_PHONE_NUMBER_TO_CHOOSE_CUSTOMER"
                  )}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }} style={{}}>
                <FormInput
                  label={L("FEEDBACK_DETAIL_CUSTOMER_ID")}
                  name="customerId"
                  rules={rules.unRequired}
                  disabled
                />
              </Col>

              <Col sm={12}>
                <FormInput
                  label={L("CONTACT_NAME")}
                  name={["customer", "fullName"]}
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
                <FormInput
                  label={L("CUSTOMER_DETAIL_EMAIL_ADDRESS")}
                  name={["customer", "emailAddress"]}
                  disabled
                />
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
              <Col sm={12}>
                <FormSelect
                  label={L("CUSTOMER_DETAIL_CONTRACT")}
                  name="contractId"
                  options={[]}
                  rule={rules.required}
                  disabled={!props.isEdit}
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
              <Col sm={{ span: 24, offset: 0 }}>
                <FormInput
                  disabled={!props.isEdit}
                  {...formHorizontalLayout24}
                  label={L("FEEDBACK_DETAIL_TITLE")}
                  name={["workflow", "subject"]}
                  rules={rules.normalText}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_FEEDBACK_TYPE")}
                  disabled={!props.isEdit}
                  name={["workflow", "trackerId"]}
                  options={wfTrackers}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_PRIORITY")}
                  disabled={!props.isEdit}
                  name={["workflow", "priorityId"]}
                  options={wfPriorities}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_STATUS")}
                  disabled={!props.isEdit}
                  name={["workflow", "statusId"]}
                  options={wfStatus}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_STAFF")}
                  selectProps={{ mode: "multiple" }}
                  disabled={!props.isEdit}
                  name={["workflow", "assignedIds"]}
                  options={assigners}
                />
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <Form.Item
                  label={L("FEEDBACK_DETAIL_CONTENT")}
                  {...formHorizontalLayout24}
                  name={["workflow", "description"]}
                >
                  <TextArea disabled={!props.isEdit} rows={3} />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(FeedbackDetail)
