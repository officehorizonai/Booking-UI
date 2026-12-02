import React, { useEffect, useState } from "react"

import { Button, Col, Collapse, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
// import companyService from "@services/clientManagement/companyService";
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import FormSelect from "@components/FormItem/FormSelect"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import DueDateDropdown from "./components/dueDateDropdown"
import FormSwitch from "@components/FormItem/FormSwitch"
import TextArea from "antd/es/input/TextArea"
import ScheduleContractTable from "./components/scheduleContractTable"
import NoticeOverview from "./components/noticeOverview"
const { Panel } = Collapse

const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts
interface IProps {
  appDataStore: AppDataStore
  disable: boolean
  formRef: any
  id: any
}
const panelKeys = {
  info: "NOTIFICATION_DETAIL_PANEL_INFO",
  contract: "NOTIFICATION_DETAIL_PANEL_CONTRACT",
}
const NotificationInfo = inject(Stores.AppDataStore)(
  observer(({ id, disable, formRef, ...props }: IProps) => {
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.info,
    ])

    useEffect(() => {}, [id])

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }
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
            header={<strong>{L(panelKeys.info)}</strong>}
            key={panelKeys.info}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24 }}>
                <FormInput
                  label={L("NOTIFICATION_DETAIL_BATCH_NAME")}
                  name="name"
                  rules={rules.required}
                  disabled={disable}
                  {...formHorizontalLayout24}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("NOTIFICATION_DETAIL_PROJECT")}
                  name="projectId"
                  rule={rules.required}
                  options={[]}
                  disabled={disable}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("NOTIFICATION_DETAIL_CONTRACT")}
                  name="initContractIds"
                  selectProps={{ mode: "multiple" }}
                  options={[]}
                  disabled={disable}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  label={L("NOTIFICATION_DETAIL_LATE_INTEREST_DATE")}
                  name="lateInterestDate"
                  rule={rules.required}
                  disabled={disable}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <Form.Item
                  label={L("NOTIFICATION_DETAIL_DUE_DATE")}
                  name="dueDate"
                >
                  <DueDateDropdown disable={disable} />
                </Form.Item>
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("NOTIFICATION_DETAIL_PAYMENT_STATUS")}
                  name="paymmentStatusIds"
                  selectProps={{ mode: "multiple" }}
                  options={[]}
                  rule={rules.required}
                  disabled={disable}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("NOTIFICATION_DETAIL_NOTICE_TEMPLATE")}
                  name="templateId"
                  options={[]}
                  rule={rules.required}
                  disabled={disable}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSwitch
                  label={L(
                    "NOTIFICATION_DETAIL_INCLUDE_CONTRACTS_HAVE_SENT_NOTICES"
                  )}
                  name="includeContractIsSendNotices"
                  disabled={disable}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("NOTIFICATION_DETAIL_DESCRIPTION")}
                  name="description"
                  {...formHorizontalLayout24}
                >
                  <TextArea rows={3} disabled={disable} />
                </Form.Item>
              </Col>

              <Col sm={{ span: 4 }} />
              <Col sm={{ span: 20 }}>
                <Button type="primary">
                  {L(id ? "BTN_CHANGE_CONDITION" : "BTN_APPLY")}
                </Button>
              </Col>
            </Row>
          </Panel>
          <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L(panelKeys.contract)}</strong>}
            key={panelKeys.contract}
          >
            <Row gutter={[8, 8]}>
              {id && (
                <Col sm={{ span: 24 }}>
                  <NoticeOverview data={dataOvv} />
                </Col>
              )}

              <Col sm={{ span: 24 }}>
                <Form.Item name="contractIds" {...formHorizontalLayout24}>
                  <ScheduleContractTable noticeId={id} tableData={fakeData} />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(NotificationInfo)
const fakeData = [
  {
    id: "1",
    contractCode: "HD-1",
    contractType: "Mua bán",
    customers: [
      {
        fullName: "Nguyễn Trí",
        emailAddress: "tri@gmail.com",
        identifierCardNumber: "1231231231",
        customerPhoneNumbers: [],
        id: 130,
      },
    ],
    totalAmount: 4000000000,
    paidAmount: 500000000,
    remainingAmount: 3500000000,
    estimatedLatePayment: 250000000,
    paymentProgress: "Trễ hạn",
    paymentSchedule: [
      {
        id: "1-2",
        code: "MD-2",
        name: "Trước khi bàn giao căn hộ",
        description: "Không trễ hơn ngày 31/05/2020",
        percentage: 20,
        dueDate: "01/02/2025",
        totalAmount: 700000000,
        paidAmount: 500000000,
        remainingAmount: 200000000,
        estimatedLatePayment: 135000,
        sendNotification: true,
        status: "Trễ hạn",
      },
      {
        id: "1-3",
        installmentCode: "MD-3",
        installmentName: "Trước khi bàn giao căn hộ",
        description: "Không trễ hơn ngày 31/08/2020",
        percentage: 20,
        dueDate: "01/03/2025",
        value: 700000000,
        paid: 0,
        remaining: 700000000,
        estimatedLatePayment: 135000,
        sendNotification: true,
        status: "Trễ hạn",
      },
      {
        id: "1-5",
        installmentCode: "MD-5",
        installmentName: "Trước khi bàn giao căn hộ",
        description: "Không trễ hơn ngày 01/01/2021",
        percentage: 20,
        dueDate: "01/05/2025",
        value: 700000000,
        paid: 0,
        remaining: 700000000,
        estimatedLatePayment: 0,
        sendNotification: true,
        status: "Chưa thanh toán",
      },
    ],
  },
  {
    id: "2",
    contractCode: "HD-2",
    contractType: "Mua bán",
    customers: [
      {
        fullName: "Nguyễn Trí",
        emailAddress: "tri@gmail.com",
        identifierCardNumber: "1231231231",
        customerPhoneNumbers: [],
        id: 130,
      },
    ],
    totalAmount: 4000000000,
    paidAmount: 500000000,
    remainingAmount: 3500000000,
    estimatedLatePayment: 250000000,
    paymentProgress: "Trễ hạn",
    paymentSchedule: [
      {
        id: "1-2",
        code: "MD-2",
        name: "Trước khi bàn giao căn hộ",
        description: "Không trễ hơn ngày 31/05/2020",
        percentage: 20,
        dueDate: "01/02/2025",
        totalAmount: 700000000,
        paidAmount: 500000000,
        remainingAmount: 200000000,
        estimatedLatePayment: 135000,
        sendNotification: true,
        status: "Trễ hạn",
      },
      {
        id: "1-3",
        installmentCode: "MD-3",
        installmentName: "Trước khi bàn giao căn hộ",
        description: "Không trễ hơn ngày 31/08/2020",
        percentage: 20,
        dueDate: "01/03/2025",
        value: 700000000,
        paid: 0,
        remaining: 700000000,
        estimatedLatePayment: 135000,
        sendNotification: true,
        status: "Trễ hạn",
      },
      {
        id: "1-5",
        installmentCode: "MD-5",
        installmentName: "Trước khi bàn giao căn hộ",
        description: "Không trễ hơn ngày 01/01/2021",
        percentage: 20,
        dueDate: "01/05/2025",
        value: 700000000,
        paid: 0,
        remaining: 700000000,
        estimatedLatePayment: 0,
        sendNotification: false,
        status: "Chưa thanh toán",
      },
    ],
  },
  // Lặp lại 2-3 lần cho giống hình ảnh nhé
]
const dataOvv = {
  contractCount: 12,
  totalPremiumValue: 135000000000,
  totalLateInterest: 135000000,
  customerCount: 250,
  notifications: {
    viaSMS: 250,
    viaEmail: 110,
  },
}
