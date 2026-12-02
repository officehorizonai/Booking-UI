import React, { useEffect } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import AppConsts from "@lib/appconst"
import { Button, Col, Form, Radio, Row } from "antd"
import { validateMessages } from "@lib/validation"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import FormSelect from "@components/FormItem/FormSelect"
import FormCheckbox from "@components/FormItem/FormCheckbox"
import PaymentscheduleSetup from "./PaymentscheduleSetup"
import {
  ConfigPaymentScheduleSetupDueDateEnum,
  ConfigPaymentScheduleSetupGenerateCalendartEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import ConfigurationPaymentStore from "@stores/configurationPaymentStore/configurationPaymentStore"
import AppDataStore from "@stores/appDataStore"

const { formVerticalLayout } = AppConsts

const ConfigPaymentScheduleSetupGenerateCalendartOption = getOptionsFromEnum(
  ConfigPaymentScheduleSetupGenerateCalendartEnum,
  "TYPE_CREATE_CANLENDAR"
)

const ConfigPaymentScheduleSetupDueDateOption = getOptionsFromEnum(
  ConfigPaymentScheduleSetupDueDateEnum,
  "TYPE_DUE_DATE"
)

type Props = {
  id: any
  visible: boolean
  onCancel: any
  configurationPaymentStore: ConfigurationPaymentStore
  appDataStore: AppDataStore
}

const PaymentScheduleModal = inject(
  Stores.ConfigurationPaymentStore,
  Stores.AppDataStore
)(
  observer((props: Props) => {
    const [form] = Form.useForm()

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        form.resetFields()
        form.setFieldsValue({
          isActive: true,
          generateCalendar:
            ConfigPaymentScheduleSetupGenerateCalendartEnum.DAY_FROM_FIRST_PAYMENT,
          dueDate: ConfigPaymentScheduleSetupDueDateEnum.EVERYDAY,
        })
      } else {
        await props.configurationPaymentStore.get(id)

        form.setFieldsValue({
          ...props.configurationPaymentStore.detailData,
        })
      }
    }

    const onSave = () => {
      form.validateFields().then(async (values) => {
        if (props.id) {
          await props.configurationPaymentStore.update({
            ...props.configurationPaymentStore.detailData,
            ...values,
          })
        } else {
          await props.configurationPaymentStore.create({
            ...values,
          })
        }

        props.onCancel()
      })
    }

    const handleClose = () => {
      form.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading, detailData } = props.configurationPaymentStore

    return (
      <CustomDrawer
        title={L(detailData?.name ?? L("DETAIL_HEADER_PAYMENT_SCHEDULE"))}
        visible={visible}
        width={800}
        onClose={handleClose}
        isLoading={isLoading}
      >
        <div className=" p-2">
          <Form
            layout="horizontal"
            form={form}
            validateMessages={validateMessages}
            {...formVerticalLayout}
            initialValues={{
              configurationPaymentPhases: [
                {
                  paymentPhaseId: undefined, // hoặc ID mặc định nếu có
                  configurationPaymentPeriods: [
                    {
                      paymentPeriodId: undefined,
                    },
                  ],
                },
              ],
            }}
          >
            <Row gutter={[4, 0]} className="bg-white p-2 box">
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("PAYMENT_SCHEDULE_DETAIL_NAME")}
                  rules={[...rules.required, ...rules.normalText]}
                  name="name"
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("PAYMENT_SCHEDULE_DETAIL_PROJECT")}
                  name="projectId"
                  options={props.appDataStore.projects.map((item) => ({
                    id: item?.item?.id,
                    value: item?.id,
                    label: `${item?.projectCode} - ${item?.projectName}`,
                  }))}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <FormInput
                  label={L("PAYMENT_SCHEDULE_DETAIL_DESCRIPTION")}
                  rules={[...rules.normalText]}
                  name="description"
                />
              </Col>

              <Col sm={{ span: 24 }}>
                <Form.Item
                  name="generateCalendar"
                  label={L("PAYMENT_SCHEDULE_CACH_TINH_NGAY_THANH_TOAN")}
                >
                  <Radio.Group
                    size="small"
                    buttonStyle="solid"
                    style={{ display: "flex" }}
                  >
                    {ConfigPaymentScheduleSetupGenerateCalendartOption.map(
                      (item) => {
                        return (
                          <Radio
                            className="mb-1"
                            key={item.value}
                            value={item.value}
                          >
                            {item.label}
                          </Radio>
                        )
                      }
                    )}
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col sm={{ span: 24 }}>
                <Form.Item
                  name="dueDate"
                  label={L("PAYMENT_SCHEDULE_NGAY_DEN_HANG")}
                >
                  <Radio.Group
                    size="small"
                    buttonStyle="solid"
                    style={{ display: "flex" }}
                  >
                    {ConfigPaymentScheduleSetupDueDateOption.map((item) => {
                      return (
                        <Radio
                          className="mb-1"
                          key={item.value}
                          value={item.value}
                        >
                          {item.label}
                        </Radio>
                      )
                    })}
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col sm={{ span: 24 }}>
                <Col span={24}>
                  <FormCheckbox
                    name="isActive"
                    label={L("PAYMENT_SCHEDULE_ACTIVE")}
                  />
                </Col>
              </Col>
            </Row>

            <Row gutter={[4, 0]} className="bg-white p-2 box mt-2">
              <Col sm={{ span: 24 }}>
                <span
                  style={{
                    color: "#AC9D64",
                    fontSize: 15,
                    fontWeight: 600,
                  }}
                >
                  {L("PAYMENT_SCHEDULE_LICH_THANH_TOAN")}
                </span>
              </Col>
              <Col sm={{ span: 24 }}>
                <PaymentscheduleSetup form={form} />
              </Col>
            </Row>
          </Form>
        </div>

        <div
          className="w-100 d-flex justify-content-end"
          style={{
            marginTop: 20,
            paddingBottom: 20,
          }}
        >
          <Button className="mr-1 bg-close text-white" onClick={handleClose}>
            {L("BTN_CLOSE")}
          </Button>
          <Button className="mr-1" type="primary" onClick={onSave}>
            {L("BTN_SAVE")}
          </Button>
        </div>
      </CustomDrawer>
    )
  })
)

export default withRouter(PaymentScheduleModal)
