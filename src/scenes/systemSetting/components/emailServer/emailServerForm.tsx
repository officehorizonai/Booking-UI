import FormCheckbox from "@components/FormItem/FormCheckbox"
import FormInput from "@components/FormItem/FormInput"
import FormNumber from "@components/FormItem/FormNumber"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import Stores from "@stores/storeIdentifier"
import SystemConfigurationStore from "@stores/system/SystemConfigurationStore"
import rules from "@utils/validation"
import { Button, Card, Col, Form, Radio, Row } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect } from "react"
const { formVerticalLayout } = AppConsts

type IProps = {
  id: any
  systemConfigurationStore: SystemConfigurationStore
  onSave: (data?: any) => void
}

const EmailServerForm: React.FC<IProps> = inject(
  Stores.SystemConfigurationStore
)(
  observer(({ systemConfigurationStore, onSave, id, ...props }) => {
    const [formRef] = Form.useForm()

    useEffect(() => {
      getDetail()
    }, [id])

    const getDetail = async () => {
      if (id) {
        await systemConfigurationStore.getEmailSenderProfile(id)
        const detail = systemConfigurationStore.currentEmailSenderProfile
        formRef.setFieldsValue({
          ...detail,
          securityType: detail?.securityType || 1, // Default to None if not set
        })
      } else {
        systemConfigurationStore.clearCurrentEmailSenderProfile()
        formRef.resetFields()
      }
    }
    const onsave = async () => {
      const formValues = await formRef.validateFields()
      await systemConfigurationStore.createOrUpdateEmailSenderProfile({
        ...formValues,
        id,
      })
      onSave()
    }

    const checkConfig = async () => {}

    return (
      <div className="w-100 h-100 flex gap-2">
        <Form
          layout="vertical"
          form={formRef}
          validateMessages={validateMessages}
          {...formVerticalLayout}
          autoComplete="off"
        >
          <Card>
            <Row gutter={[8, 0]}>
              <Col span={24} className="border-b mb-2">
                {L("EMAIL_SEVER_FORM_CONFIG_EMAIL")}
              </Col>
              <Col span={12}>
                <FormInput
                  label={L("EMAIL_SEVER_MAIL_SERVER")}
                  name={"host"}
                  rules={[...rules.required, ...rules.normalText]}
                />
              </Col>
              <Col span={12}>
                <FormNumber
                  label={L("EMAIL_SEVER_PORT")}
                  name={"port"}
                  rule={[...rules.required, ...rules.maxNumber]}
                />
              </Col>
              <Col span={12}>
                <FormInput
                  label={L("EMAIL_SEVER_USERNAME")}
                  name={"userName"}
                  rules={[...rules.required, ...rules.normalText]}
                />
              </Col>
              <Col span={12}>
                <FormInput
                  label={L("EMAIL_SEVER_PASSWORD")}
                  name={"password"}
                  type="password"
                  autoComplete="new-password"
                  rules={[...rules.required, ...rules.normalText]}
                />
              </Col>
              <Col span={24}>
                <FormInput
                  label={L("EMAIL_SEVER_EMAIL_SEND_ADDRESS")}
                  name={"defaultFromAddress"}
                  rules={[...rules.required, ...rules.emailAddress]}
                />
              </Col>
              <Col span={24}>
                <FormInput
                  label={L("EMAIL_SEVER_EMAIL_SHOW_ADDRESS")}
                  name={"defaultFromDisplayName"}
                  rules={[...rules.unRequired, ...rules.emailAddress]}
                />
              </Col>
              <Col span={24}>
                <FormInput
                  label={L("EMAIL_SEVER_DISPLAY_NAME")}
                  name={"name"}
                  rules={[...rules.required, ...rules.normalText]}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                {/* 1:None, 2: SSL/TLS, 3: STARTTLS */}
                <Form.Item
                  name="securityType"
                  label={L("EMAIL_SEVER_SECURITY_TYPE")}
                >
                  <Radio.Group
                    size="small"
                    buttonStyle="solid"
                    style={{ display: "flex" }}
                  >
                    <Radio value={1}>None</Radio>
                    <Radio value={2}>SSL/TLS</Radio>
                    <Radio value={3}>STARTTLS</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
              <Col span={24}>
                <FormCheckbox
                  label={L("EMAIL_SEVER_IS_ACTIVE")}
                  name={"isActive"}
                />
              </Col>
              <Col span={24} className="flex gap-1 right-content">
                <Button type="primary" onClick={() => checkConfig()}>
                  {L("BTN_CHECK_CONFIG")}
                </Button>
                <Button type="primary" onClick={() => onsave()}>
                  {L(id ? "BTN_SAVE" : "BTN_CREATE")}
                </Button>
              </Col>
            </Row>
          </Card>
        </Form>
      </div>
    )
  })
)
export default withRouter(EmailServerForm)
