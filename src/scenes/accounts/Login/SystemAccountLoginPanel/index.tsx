import "./index.less"

import React, { useState } from "react"

import { userLayout } from "@components/Layout/Router/router.config"
import { Button, Col, Form, Row } from "antd"
import { useNavigate } from "react-router-dom"
import { validateMessages } from "../../../../lib/validation"
import AuthenticationStore from "../../../../stores/authenticationStore"
// import { LeftOutlined } from "@ant-design/icons";
import FormInput from "@components/FormItem/FormInput"
import FormInputPassword from "@components/FormItem/FormInput/FormInputPassword"
import { L } from "@lib/abpUtility"
import rules from "@utils/validation"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"

export interface ILoginProps {
  authenticationStore: AuthenticationStore
  history: any
  location: any
  handleBack: () => void
}

const SystemAccountLoginPanel = inject(Stores.AuthenticationStore)(observer(function SystemAccountLoginPanel(props: ILoginProps) {
  const formRef: any = React.createRef()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const handleSubmit = async (values: any) => {
    if (values) {
      try {
        setIsLoading(true)
        await props.authenticationStore.login(values)
        localStorage.setItem(
          "emailLogin",
          JSON.stringify(values?.userNameOrEmailAddress)
        )
        sessionStorage.setItem("rememberMe", props.authenticationStore.loginModel.rememberMe ? "1" : "0")

        if (props.authenticationStore?.isOtpStep) {
          return navigate("/account/login-verify?step=otpVerify")
        }
      } finally {
        setIsLoading(false)
      }
    }
  }

  const handleForgotPasswordClick = () => {
    const forgotPasswordPath = userLayout.forgotPassword.path
    navigate(forgotPasswordPath)
  }
  return (
    <Form
      ref={formRef}
      onFinish={handleSubmit}
      validateMessages={validateMessages}
      layout={"vertical"}
    >
      <Row style={{ marginTop: "20px" }} gutter={[16, 16]}>
        {/* <Col span={4} className="h-100 text-center">
          <Button
            className="rounded"
            size="large"
            icon={
              <LeftOutlined style={{ fontSize: "16px", color: "#d3a429" }} />
            }
            onClick={() => props.handleBack()}
          />
        </Col> */}
        <Col span={24}>
          <div className="w-100 text-center ml-1">
            <h2 className="ml-1">{L("LOGIN_WITH_ACCOUNT")}</h2>
          </div>
        </Col>
        <Col span={24} offset={0}>
          <FormInput
            name="userNameOrEmailAddress"
            rules={rules.required}
            label={L("USERNAME_OR_EMAIL")}
          />
        </Col>
        <Col span={24} offset={0}>
          <FormInputPassword
            name="password"
            rule={rules.password}
            label={L("PASSWORD")}
          />
          {/* <Form.Item
            name="password"
            rules={rules.password}
            label={L("PASSWORD")}
          >
            <Input.Password placeholder={L("PASSWORD")} size="large" />
          </Form.Item> */}
        </Col>
      </Row>
      <Row>
        <Col span={24}>
          <Button
            style={{ width: "100%", marginTop: "10px" }}
            htmlType={"submit"}
            type="primary"
            loading={isLoading}
            shape="round"
          >
            {L("BTN_LOGIN")}
          </Button>
        </Col>
        {/* <Col span={24} style={{ marginTop: "20px", textAlign: "center" }}>
          <Link
            to={{ pathname: userLayout.register.path }}
            style={{ fontWeight: 600 }}
          >
            {L("REGISTER")}
          </Link>
        </Col> */}
        <Col span={24} style={{ marginTop: "10px", textAlign: "center" }}>

          <Button
            onClick={handleForgotPasswordClick}
            type="link"
            style={{ fontWeight: 600 }}
          >
            {L("FORGOT_PASSWORD")}
          </Button>

        </Col>
      </Row>
    </Form>
  )
}))

export default SystemAccountLoginPanel
