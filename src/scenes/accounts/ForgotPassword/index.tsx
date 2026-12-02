import { LeftOutlined, LockOutlined, UserOutlined } from "@ant-design/icons"
import { userLayout } from "@components/Layout/Router/router.config"
import withRouter from "@components/Layout/Router/withRouter"
import { firebaseConfig } from "@lib/appconst"
import { notifySuccess } from "@lib/helper"
import accountService from "@services/account/accountService"
import rules from "@utils/validation"
import { Button, Card, Col, Form, Input, Row } from "antd"
import { initializeApp } from "firebase/app"
import {
  RecaptchaVerifier,
  getAuth,
  signInWithPhoneNumber,
} from "firebase/auth"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import { L } from "../../../lib/abpUtility"
import { validateMessages } from "../../../lib/validation"
import AccountStore from "../../../stores/accountStore"
import SessionStore from "../../../stores/sessionStore"
import Stores from "../../../stores/storeIdentifier"
import "./index.less"

declare let window: any
declare let grecaptcha: any

export interface IForgotPasswordProps {
  sessionStore?: SessionStore
  accountStore?: AccountStore
  navigate: any
  location: any
}

const forgotPassword = {
  sendRequest: 1,
  confirmCode: 2,
  resetPassword: 3,
  finish: 4,
}

const getFirebaseAuth = () => {
  const app = initializeApp(firebaseConfig)
  return getAuth(app)
}

const ForgotPassword: React.FC<IForgotPasswordProps> = (props) => {
  const [form] = Form.useForm()
  const [deviceReceiveConfirmCode, setDeviceReceiveConfirmCode] = useState(0)
  const [code, setCode] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined)
  const [forgotPasswordStep, setForgotPasswordStep] = useState(forgotPassword.sendRequest)
  const [userNameOrEmailAddress, setUserNameOrEmailAddress] = useState("")
  const [sessionKey, setSessionKey] = useState("")

  useEffect(() => {
    const params = new URLSearchParams(props.location?.search)
    const email = params.get("emailaddress")
    const resetCode = params.get("resetCode")
    if (email && resetCode) {
      setForgotPasswordStep(forgotPassword.resetPassword)
      form.setFieldsValue({ emailAddress: email, resetCode })
    }
  }, [props.location?.search, form])

  const backToLogin = () => {
    props.navigate(userLayout.accountLogin.path)
  }

  const handleSendUsername = async () => {
    try {
      setErrorMessage(undefined)
      const formValues = await form.validateFields()
      if (formValues.userNameOrEmailAddress) {
        const data = await accountService.SendPasswordResetCode({
          emailAddress: formValues.userNameOrEmailAddress,
        })
        if (data === null) {
          return
        }
        setSessionKey(data)
        setForgotPasswordStep(forgotPassword.confirmCode)
        setUserNameOrEmailAddress(formValues.userNameOrEmailAddress)

        if (data.state) {
          if (data.state === 2) {
            if (firebaseConfig.apiKey) {
              const auth = getFirebaseAuth()
              window.recaptchaVerifier = new RecaptchaVerifier(
                auth,
                "recaptcha-container",
                {
                  size: "invisible",
                }
              )
              window.confirmationResult = await signInWithPhoneNumber(
                auth,
                formValues.userNameOrEmailAddress,
                window.recaptchaVerifier
              ).catch((error) => {
                setErrorMessage(error.message)
                window.recaptchaVerifier?.render().then(function (widgetId: any) {
                  grecaptcha.reset(widgetId)
                })
              })
            } else {
              setErrorMessage("Firebase API Key is missing or empty in environment configuration.")
            }
          }

          setDeviceReceiveConfirmCode(data.state)
          await notifySuccess("", L(data.message))
        }
      }
    } catch (error: any) {
      if (error?.message) {
        setErrorMessage(error.message)
      }
    }
  }

  const handleConfirmCode = async () => {
    if (code.length !== 6) return
    if (deviceReceiveConfirmCode === 2) {
      const confirmationResult = window.confirmationResult
      if (!confirmationResult) {
        return
      }
      await confirmationResult
        .confirm(code)
        .then(async () => {
          setForgotPasswordStep(forgotPassword.resetPassword)
        })
        .catch((error: any) => {
          setErrorMessage(error.message)
        })
    }
    setForgotPasswordStep(forgotPassword.resetPassword)
  }

  const handleResetPassword = async () => {
    const params = new URLSearchParams(props.location?.search)
    const emailAddr = params.get("emailaddress") ?? userNameOrEmailAddress
    const resetCode = params.get("resetCode") ?? code
    const formValues = await form.validateFields()
    await accountService.resetPasswordUser({
      emailAddress: emailAddr,
      password: formValues.password,
      resetCode: resetCode,
      sessionKey: sessionKey,
    })

    await notifySuccess(L("SUCCESSFULLY"), L("RESET_PASSWORD_SUCCESSFULLY"))
    setForgotPasswordStep(forgotPassword.finish)
  }

  const currentYear = new Date().getFullYear()

  return (
    <Form
      form={form}
      validateMessages={validateMessages}
      layout={"vertical"}
      className="h-100"
    >
      <Row className="page-forgot-password">
        <Col xs={0} md={16} className="h-100 col-right">
          <span className="footer-copy-right">
            {`Copyright ${currentYear} © Bản quyền thuộc về ...`}
          </span>
        </Col>
        <Col xs={24} md={8} className="h-100 col-left name">
          <Card className="h-100">
            <div className="h-100 d-flex flex-column justify-content-around">
              <div style={{ textAlign: "center" }}>
                <img style={{ width: 180 }} src="/assets/images/logo.png" alt="logo" />
                <br />
                <img src="../../../assets/images/auth/union.png" alt="union" />
                <p className="mt-3 welcome-message">{L("WELCOME_MESSAGE")}</p>
              </div>
              <div className=" w-100">
                <div id="recaptcha-container" />
                <div style={{ maxWidth: "360px", margin: "auto" }}>
                  {forgotPasswordStep === forgotPassword.sendRequest && (
                    <Row className="mt-3">
                      <Col span={4} className="h-100 text-center">
                        <Button
                          className="rounded"
                          size="large"
                          icon={
                            <LeftOutlined
                              style={{ fontSize: "16px", color: "#d3a429" }}
                            />
                          }
                          onClick={backToLogin}
                        />
                      </Col>
                      <Col span={20}>
                        <div className="w-100">
                          <h2>{L("FORGOT_PASSWORD_TITLE")}</h2>
                          <div>{L("ENTER_YOUR_EMAIL_TO_RECEIVE_OTP")}</div>
                        </div>
                      </Col>
                      <Col span={24} offset={0} className="my-3">
                        <Form.Item
                          name="userNameOrEmailAddress"
                          rules={rules.emailAddress}
                          label={L("EMAIL_OR_PHONE_NUMBER")}
                        >
                          <Input
                            placeholder={L("EMAIL_OR_PHONE_NUMBER")}
                            prefix={
                              <UserOutlined
                                style={{ color: "rgba(0,0,0,.25)" }}
                              />
                            }
                            size="large"
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} className="mt-3 p-1">
                        <Button
                          style={{ width: "100%" }}
                          type="primary"
                          shape="round"
                          loading={props.accountStore?.isLoading || false}
                          onClick={() => handleSendUsername()}
                        >
                          {L("BTN_SEND")}
                        </Button>
                      </Col>
                    </Row>
                  )}
                  {forgotPasswordStep === forgotPassword.confirmCode && (
                    <Row className="mt-3">
                      <Col span={4} className="h-100 text-center">
                        <Button
                          className="rounded"
                          size="large"
                          icon={
                            <LeftOutlined
                              style={{ fontSize: "16px", color: "#d3a429" }}
                            />
                          }
                          onClick={backToLogin}
                        />
                      </Col>
                      <Col span={20}>
                        <div className="w-100">
                          <h2>{L("CONFIRM_CODE")}</h2>
                          <div>{L("ENTER_OTP")}</div>
                        </div>
                      </Col>
                      <div className="text-danger">{errorMessage}</div>
                      <Col span={24} offset={0} className="my-3 text-center">
                        <Input.OTP value={code} onChange={(value) => setCode(value)} />
                      </Col>
                      <Col span={24} className="mt-3 p-1">
                        <Button
                          className="w-100"
                          type="primary"
                          shape="round"
                          onClick={() => handleConfirmCode()}
                          loading={props.accountStore?.isLoading || false}
                        >
                          {L("BTN_VERIFY_CODE")}
                        </Button>
                      </Col>
                    </Row>
                  )}
                  {forgotPasswordStep === forgotPassword.resetPassword && (
                    <Row className="mt-3">
                      <Col span={4} className="h-100 text-center">
                        <Button
                          size="large"
                          className="rounded"
                          icon={
                            <LeftOutlined
                              style={{ fontSize: "16px", color: "#d3a429" }}
                            />
                          }
                          onClick={backToLogin}
                        />
                      </Col>
                      <Col span={20}>
                        <div className="w-100">
                          <h2>{L("NEW_PASSWORD_TITLE")}</h2>
                          <div>{L("SET_UP_NEW_PASSWORD")}</div>
                        </div>
                      </Col>
                      <Col span={24} offset={0}>
                        <Form.Item
                          name="password"
                          rules={rules.password}
                          label={L("NEW_PASSWORD")}
                        >
                          <Input.Password
                            visibilityToggle
                            size="large"
                            placeholder={L("NEW_PASSWORD")}
                            prefix={
                              <LockOutlined
                                style={{ color: "rgba(0,0,0,.25)" }}
                              />
                            }
                            type="password"
                          />
                        </Form.Item>
                        <Form.Item
                          name="passwordRetype"
                          rules={rules.passwordRetype}
                          label={L("NEW_PASSWORD_RETYPE")}
                        >
                          <Input.Password
                            visibilityToggle
                            size="large"
                            placeholder={L("NEW_PASSWORD_RETYPE")}
                            prefix={
                              <LockOutlined
                                style={{ color: "rgba(0,0,0,.25)" }}
                              />
                            }
                            type="password"
                          />
                        </Form.Item>
                      </Col>
                      <Col span={24} className="mt-3 p-1">
                        <Button
                          style={{ width: "100%" }}
                          type="primary"
                          shape="round"
                          onClick={handleResetPassword}
                          loading={props.accountStore?.isLoading || false}
                        >
                          {L("BTN_RESET_PASSWORD")}
                        </Button>
                      </Col>
                    </Row>
                  )}
                  {forgotPasswordStep === forgotPassword.finish && (
                    <Row className="mt-3">
                      <Col span={4} className="h-100 text-center">
                        <Button
                          icon={
                            <LeftOutlined
                              style={{ fontSize: "14px", fontWeight: 600 }}
                            />
                          }
                          className="rounded"
                          onClick={backToLogin}
                        />
                      </Col>
                      <Col span={20} className="text-center">
                        <h2>{L("RESET_PASSWORD_SUCCESS_MESSAGE")}</h2>
                      </Col>
                    </Row>
                  )}
                </div>
              </div>
              <div />
              <div />
            </div>
          </Card>
        </Col>
      </Row>
    </Form>
  )
}

export default withRouter(
  inject(Stores.SessionStore, Stores.AccountStore)(observer(ForgotPassword))
)
