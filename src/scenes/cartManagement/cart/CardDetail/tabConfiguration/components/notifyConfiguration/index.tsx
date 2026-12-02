import React, { useEffect, useState } from "react"

import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import { Col, Form, Radio, Row, Tabs } from "antd"
import { L } from "@lib/abpUtility"
import AppDataStore from "@stores/appDataStore"
import FormSelect from "@components/FormItem/FormSelect"
import {
  CartNotificationAgencyMasterEnum,
  getOptionsFromEnum,
  NotificationTypeEnum,
} from "@lib/enum"
import FormCheckbox from "@components/FormItem/FormCheckbox"
import AppConsts from "@lib/appconst"
import TagsInput from "@components/Inputs/TagsInput"
import { useIsMobile } from "@lib/helper"

const { formVerticalLayout, dataType } = AppConsts

interface IProps {
  appDataStore: AppDataStore
  disabled?: boolean
  form: any
}

const notifyTypeOptions = getOptionsFromEnum(
  NotificationTypeEnum,
  "NOTIFY_TYPE"
)

const cartNotifyAgencyMasterOptions = getOptionsFromEnum(
  CartNotificationAgencyMasterEnum,
  "NOTIFY_AGENCY_MASTER"
)

const tabKeys = {
  tabInvest: "CART_DETAI_NOTIFY_INVEST",
  tabAgency: "CART_DETAI_NOTIFY_AGENCY",
  tabCustomer: "CART_DETAI_NOTIFY_CUSTOMER",
  tabConfig: "CART_DETAI_NOTIFY_CONFIG",
}

const NotificationItemInvest: React.FC<{
  indexNumber: number
  field: any
  form: any
  disabled?: boolean
  listEmployee: any[]
  isMobile: boolean
}> = inject(Stores.AppDataStore)(
  observer(({ indexNumber, field, form, disabled, listEmployee, isMobile }) => {
    return (
      <>
        {!isMobile && (
          <Col
            className="d-flex justify-content-center border-b align-items-center"
            span={2}
          >
            {indexNumber}
          </Col>
        )}
        <Col xs={{ span: 16 }} sm={{ span: 8 }} className="border-b">
          <FormSelect
            formItemClass="pt-2"
            name={[field.name, "notificationType"]}
            options={notifyTypeOptions}
            disabled={true}
            selectProps={{ suffixIcon: null, variant: "borderless" }}
          />
        </Col>
        <Col
          sm={{ span: 7 }}
          xs={{ span: 4 }}
          className="d-flex justify-content-center border-b align-items-center"
        >
          <FormCheckbox name={[field.name, "isInvestorReceiveEmail"]} />
        </Col>
        <Col
          className="d-flex justify-content-center border-b align-items-center"
          sm={{ span: 7 }}
          xs={{ span: 4 }}
        >
          <FormCheckbox name={[field.name, "isInvestorReceiveSms"]} />
        </Col>
        <Col xs={{ span: 0 }}>
          <FormSelect
            label={L("CART_NOTIFY_CONFIG_USERS")}
            name={[field.name, "userIds"]}
            options={listEmployee}
            selectProps={{ mode: "multiple" }}
            disabled={disabled}
            {...formVerticalLayout}
          />
          <Form.Item
            label={L("CART_NOTIFY_CONFIG_EMAILS")}
            name={[field.name, "emails"]}
            {...formVerticalLayout}
          >
            <TagsInput
              disabled={disabled}
              placeholder={L("EMAIL")}
              type={dataType.email}
            />
          </Form.Item>
        </Col>
      </>
    )
  })
)

const NotificationAgency: React.FC<{
  indexNumber: number
  field: any
  form: any
  disabled?: boolean
  isMobile: boolean
}> = inject(Stores.AppDataStore)(
  observer(({ indexNumber, field, form, disabled, isMobile }) => {
    return (
      <>
        {!isMobile && (
          <Col
            className="d-flex justify-content-center border-b align-items-center"
            span={2}
          >
            {indexNumber}
          </Col>
        )}
        <Col xs={{ span: 16 }} sm={{ span: 8 }} className="border-b">
          <FormSelect
            formItemClass="pt-2"
            name={[field.name, "notificationType"]}
            options={notifyTypeOptions}
            disabled={true}
            selectProps={{ suffixIcon: null, variant: "borderless" }}
          />
        </Col>
        <Col
          className="d-flex justify-content-center border-b align-items-center"
          xs={{ span: 4 }}
          sm={{ span: 7 }}
        >
          <FormCheckbox name={[field.name, "isAgencyMasterReceiveEmail"]} />
        </Col>
        <Col
          className="d-flex justify-content-center border-b align-items-center"
          xs={{ span: 4 }}
          sm={{ span: 7 }}
        >
          <FormCheckbox name={[field.name, "isAgencyMasterReceiveSms"]} />
        </Col>
        <Col xs={{ span: 0 }}>
          <Form.Item name={[field.name, "agencyMasterNotificationType"]}>
            <Radio.Group
              options={cartNotifyAgencyMasterOptions.map((i) => {
                return {
                  value: i.id,
                  label: i.label,
                }
              })}
              style={{ display: "flex" }}
              size="middle"
            />
          </Form.Item>
        </Col>
      </>
    )
  })
)

const NotificationCustomer: React.FC<{
  indexNumber: number
  field: any
  form: any
  disabled?: boolean
  isMobile: boolean
}> = inject(Stores.AppDataStore)(
  observer(({ indexNumber, field, form, disabled, isMobile }) => {
    return (
      <>
        {!isMobile && (
          <Col
            className="d-flex justify-content-center border-b align-items-center"
            span={2}
          >
            {indexNumber}
          </Col>
        )}
        <Col className="border-b" xs={{ span: 16 }} sm={{ span: 8 }}>
          <FormSelect
            formItemClass="pt-2"
            name={[field.name, "notificationType"]}
            options={notifyTypeOptions}
            disabled={true}
            selectProps={{ suffixIcon: null, variant: "borderless" }}
          />
        </Col>
        <Col
          className="d-flex justify-content-center border-b align-items-center"
          xs={{ span: 4 }}
          sm={{ span: 7 }}
        >
          <FormCheckbox name={[field.name, "isClientReceiveEmail"]} />
        </Col>
        <Col
          className="d-flex justify-content-center border-b align-items-center"
          xs={{ span: 4 }}
          sm={{ span: 7 }}
        >
          <FormCheckbox name={[field.name, "isClientReceiveSms"]} />
        </Col>
      </>
    )
  })
)
const NotificationConfig: React.FC<{
  indexNumber: number
  field: any
  form: any
  disabled?: boolean
  listCartTemplateEmail: any[]
  listCartTemplateSms: any[]
  isMobile: boolean
}> = inject(Stores.AppDataStore)(
  observer(
    ({
      indexNumber,
      field,
      form,
      disabled,
      listCartTemplateEmail,
      listCartTemplateSms,
      isMobile,
    }) => {
      return (
        <>
          {!isMobile && (
            <Col
              className="d-flex justify-content-center border-b align-items-center"
              span={2}
            >
              {indexNumber}
            </Col>
          )}
          <Col className="border-b" xs={{ span: 8 }}>
            <FormSelect
              formItemClass="pt-2"
              name={[field.name, "notificationType"]}
              options={notifyTypeOptions}
              disabled={true}
              selectProps={{ suffixIcon: null, variant: "borderless" }}
            />
          </Col>
          <Col xs={{ span: 8 }} sm={{ span: 7 }} className="border-b">
            <FormSelect
              formItemClass="pt-2"
              options={listCartTemplateEmail}
              name={[field.name, "emailTemplateId"]}
              selectProps={{ suffixIcon: null }}
            />
          </Col>
          <Col xs={{ span: 8 }} sm={{ span: 7 }} className="border-b">
            <FormSelect
              formItemClass="pt-2"
              options={listCartTemplateSms}
              name={[field.name, "SmsTemplateId"]}
              selectProps={{ suffixIcon: null }}
            />
          </Col>
        </>
      )
    }
  )
)

const NotifyConfiguration: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({ disabled, form, ...props }) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabInvest)
    const parentEmails = Form.useWatch("emailsAll", form)
    const parentUserIds = Form.useWatch("userIdsAll", form)
    const isMobile = useIsMobile()
    useEffect(() => {
      props.appDataStore.getListCartTemplateSms()
      props.appDataStore.getListCartTemplateEmail()
    }, [])
    const parentagencyMasterNotificationType = Form.useWatch(
      "agencyMasterNotificationTypeAll",
      form
    )

    useEffect(() => {
      if (parentEmails || parentUserIds) {
        const notifications = form.getFieldValue("notifications") || []

        const updated = notifications.map((n) => ({
          ...n,
          emails: parentEmails ?? n.emails,
          userIds: parentUserIds ?? n.userIds,
          agencyMasterNotificationType:
            parentagencyMasterNotificationType ??
            n.agencyMasterNotificationType,
        }))

        form.setFieldsValue({ notifications: updated })
      }
    }, [parentEmails, parentUserIds, parentagencyMasterNotificationType])

    const changeTab = async (tabKey) => {
      setTabActiveKey(tabKey)
    }

    const { listEmployee, listCartTemplateEmail, listCartTemplateSms } =
      props.appDataStore

    return (
      <>
        <Tabs
          activeKey={tabActiveKey}
          onTabClick={changeTab}
          className={"h-100"}
        >
          <Tabs.TabPane
            style={{ gap: 0 }}
            tab={L(tabKeys.tabInvest)}
            key={tabKeys.tabInvest}
          >
            <Row gutter={[8, 0]} className="mb-2">
              <Col xs={{ span: 24 }}>
                <FormSelect
                  label={L("CART_NOTIFY_CONFIG_USERS")}
                  name={"userIdsAll"}
                  options={listEmployee}
                  selectProps={{ mode: "multiple" }}
                  disabled={disabled}
                  {...formVerticalLayout}
                />

                <Form.Item
                  label={L("CART_NOTIFY_CONFIG_EMAILS")}
                  name="emailsAll"
                  {...formVerticalLayout}
                >
                  <TagsInput
                    disabled={disabled}
                    placeholder={L("EMAIL")}
                    type={dataType.email}
                  />
                </Form.Item>
              </Col>
              {!isMobile && (
                <Col
                  xs={{ span: 2 }}
                  style={{
                    backgroundColor: "#FAFAFA",
                    fontWeight: 600,
                    paddingBottom: "5px",
                    paddingTop: "5px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  {L("CART_NOTI_STT")}
                </Col>
              )}
              <Col
                xs={{ span: 16 }}
                sm={{ span: 8 }}
                style={{
                  backgroundColor: "#FAFAFA",
                  fontWeight: 600,
                  paddingBottom: "5px",
                  paddingTop: "5px",
                }}
              >
                {L("CART_NOTI_TYPE")}
              </Col>
              <Col
                xs={{ span: 4 }}
                sm={{ span: 7 }}
                style={{
                  backgroundColor: "#FAFAFA",
                  fontWeight: 600,
                  paddingBottom: "5px",
                  paddingTop: "5px",
                }}
                className="d-flex justify-content-center"
              >
                {L(isMobile ? "NOTI_EMAIL" : "CART_NOTI_RECEIVE_EMAIL")}
              </Col>
              <Col
                className="d-flex justify-content-center"
                xs={{ span: 4 }}
                sm={{ span: 7 }}
                style={{
                  backgroundColor: "#FAFAFA",
                  fontWeight: 600,
                  paddingBottom: "5px",
                  paddingTop: "5px",
                }}
              >
                {L(isMobile ? "NOTI_SMS" : "CART_NOTI_RECEIVE_SMS")}
              </Col>
            </Row>

            <Form.List name="notifications">
              {(fields, { add, remove }) => (
                <Row gutter={[8, 0]} className="mb-2">
                  {fields.map((field, index) => (
                    <NotificationItemInvest
                      listEmployee={listEmployee}
                      indexNumber={index + 1}
                      field={field}
                      form={form}
                      disabled={disabled}
                      isMobile={isMobile}
                    />
                  ))}
                </Row>
              )}
            </Form.List>
          </Tabs.TabPane>
          <Tabs.TabPane
            style={{ gap: 0 }}
            tab={L(tabKeys.tabAgency)}
            key={tabKeys.tabAgency}
          >
            <Row gutter={[8, 0]} className="mb-2">
              <Col xs={{ span: 24 }}>
                <Form.Item name={"agencyMasterNotificationTypeAll"}>
                  <Radio.Group
                    options={cartNotifyAgencyMasterOptions.map((i) => {
                      return {
                        value: i.id,
                        label: i.label,
                      }
                    })}
                    style={{ display: "flex" }}
                    size="middle"
                  />
                </Form.Item>
              </Col>

              {!isMobile && (
                <Col
                  xs={{ span: 2 }}
                  style={{
                    backgroundColor: "#FAFAFA",
                    fontWeight: 600,
                    paddingBottom: "5px",
                    paddingTop: "5px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  {L("CART_NOTI_STT")}
                </Col>
              )}
              <Col
                xs={{ span: 16 }}
                sm={{ span: 8 }}
                style={{
                  backgroundColor: "#FAFAFA",
                  fontWeight: 600,
                  paddingBottom: "5px",
                  paddingTop: "5px",
                }}
              >
                {L("CART_NOTI_TYPE")}
              </Col>
              <Col
                xs={{ span: 4 }}
                sm={{ span: 7 }}
                style={{
                  backgroundColor: "#FAFAFA",
                  fontWeight: 600,
                  paddingBottom: "5px",
                  paddingTop: "5px",
                }}
                className="d-flex justify-content-center"
              >
                {L(isMobile ? "NOTI_EMAIL" : "CART_NOTI_RECEIVE_EMAIL")}
              </Col>
              <Col
                className="d-flex justify-content-center"
                xs={{ span: 4 }}
                sm={{ span: 7 }}
                style={{
                  backgroundColor: "#FAFAFA",
                  fontWeight: 600,
                  paddingBottom: "5px",
                  paddingTop: "5px",
                }}
              >
                {L(isMobile ? "NOTI_SMS" : "CART_NOTI_RECEIVE_SMS")}
              </Col>
            </Row>
            <Form.List name="notifications">
              {(fields, { add, remove }) => (
                <Row gutter={[8, 0]} className="mb-2">
                  {fields.map((field, index) => (
                    <NotificationAgency
                      indexNumber={index + 1}
                      key={field.key}
                      field={field}
                      form={form}
                      disabled={disabled}
                      isMobile={isMobile}
                    />
                  ))}
                </Row>
              )}
            </Form.List>
          </Tabs.TabPane>
          <Tabs.TabPane
            style={{ gap: 0 }}
            tab={L(tabKeys.tabCustomer)}
            key={tabKeys.tabCustomer}
          >
            <Row gutter={[8, 0]} className="mb-2">
              {!isMobile && (
                <Col
                  xs={{ span: 2 }}
                  style={{
                    backgroundColor: "#FAFAFA",
                    fontWeight: 600,
                    paddingBottom: "5px",
                    paddingTop: "5px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  {L("CART_NOTI_STT")}
                </Col>
              )}
              <Col
                xs={{ span: 16 }}
                sm={{ span: 8 }}
                style={{
                  backgroundColor: "#FAFAFA",
                  fontWeight: 600,
                  paddingBottom: "5px",
                  paddingTop: "5px",
                }}
              >
                {L("CART_NOTI_TYPE")}
              </Col>
              <Col
                xs={{ span: 4 }}
                sm={{ span: 7 }}
                style={{
                  backgroundColor: "#FAFAFA",
                  fontWeight: 600,
                  paddingBottom: "5px",
                  paddingTop: "5px",
                }}
                className="d-flex justify-content-center"
              >
                {L(isMobile ? "NOTI_EMAIL" : "CART_NOTI_RECEIVE_EMAIL")}
              </Col>
              <Col
                className="d-flex justify-content-center"
                xs={{ span: 4 }}
                sm={{ span: 7 }}
                style={{
                  backgroundColor: "#FAFAFA",
                  fontWeight: 600,
                  paddingBottom: "5px",
                  paddingTop: "5px",
                }}
              >
                {L(isMobile ? "NOTI_SMS" : "CART_NOTI_RECEIVE_SMS")}
              </Col>
            </Row>
            <Form.List name="notifications">
              {(fields, { add, remove }) => (
                <Row gutter={[8, 0]} className="mb-2">
                  {fields.map((field, index) => (
                    <NotificationCustomer
                      indexNumber={index + 1}
                      field={field}
                      form={form}
                      disabled={disabled}
                      isMobile={isMobile}
                    />
                  ))}
                </Row>
              )}
            </Form.List>
          </Tabs.TabPane>
          <Tabs.TabPane
            style={{ gap: 0 }}
            tab={L(tabKeys.tabConfig)}
            key={tabKeys.tabConfig}
          >
            <div style={{ overflowX: "auto" }}>
              <Row gutter={[8, 0]} style={{ width: isMobile ? 600 : "auto" }}>
                {!isMobile && (
                  <Col
                    xs={{ span: 2 }}
                    style={{
                      backgroundColor: "#FAFAFA",
                      fontWeight: 600,
                      paddingBottom: "5px",
                      paddingTop: "5px",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    {L("CART_NOTI_STT")}
                  </Col>
                )}
                <Col
                  xs={{ span: 8 }}
                  sm={{ span: 8 }}
                  style={{
                    backgroundColor: "#FAFAFA",
                    fontWeight: 600,
                    paddingBottom: "5px",
                    paddingTop: "5px",
                  }}
                >
                  {L("CART_NOTI_TYPE")}
                </Col>
                <Col
                  xs={{ span: 8 }}
                  sm={{ span: 7 }}
                  style={{
                    backgroundColor: "#FAFAFA",
                    fontWeight: 600,
                    paddingBottom: "5px",
                    paddingTop: "5px",
                  }}
                  className="d-flex justify-content-center"
                >
                  {L(isMobile ? "NOTI_EMAIL" : "CART_NOTI_RECEIVE_EMAIL")}
                </Col>
                <Col
                  className="d-flex justify-content-center"
                  xs={{ span: 8 }}
                  sm={{ span: 7 }}
                  style={{
                    backgroundColor: "#FAFAFA",
                    fontWeight: 600,
                    paddingBottom: "5px",
                    paddingTop: "5px",
                  }}
                >
                  {L(isMobile ? "NOTI_SMS" : "CART_NOTI_RECEIVE_SMS")}
                </Col>
              </Row>
              <Form.List name="notifications">
                {(fields, { add, remove }) => (
                  <Row
                    gutter={[8, 0]}
                    style={{ width: isMobile ? 600 : "auto" }}
                  >
                    {fields.map((field, index) => (
                      <NotificationConfig
                        listCartTemplateEmail={listCartTemplateEmail}
                        listCartTemplateSms={listCartTemplateSms}
                        indexNumber={index + 1}
                        field={field}
                        form={form}
                        disabled={disabled}
                        isMobile={isMobile}
                      />
                    ))}
                  </Row>
                )}
              </Form.List>
            </div>
          </Tabs.TabPane>
        </Tabs>
      </>
    )
  })
)

export default withRouter(NotifyConfiguration)
