import "./index.less"

import { MailOutlined, PhoneOutlined } from "@ant-design/icons"
import { Button, Card, Col, Row } from "antd"
import { inject, observer } from "mobx-react"
import * as React from "react"

import withRouter from "@components/Layout/Router/withRouter"
import { loginMethods, loginSteps } from "@lib/appconst"
import { L } from "../../../lib/abpUtility"

import PhoneLoginPanel from "@scenes/accounts/Login/PhoneLoginPanel"
import SystemAccountLoginPanel from "@scenes/accounts/Login/SystemAccountLoginPanel"
import SocialLogin from "./SocialLogin/SocialLogin"
import VerifyOTPLogin from "./VerifyOTPLogin"

import AccountStore from "../../../stores/accountStore"
import AuthenticationStore from "../../../stores/authenticationStore"
import SessionStore from "../../../stores/sessionStore"
import Stores from "../../../stores/storeIdentifier"

declare let abp: any

export interface ILoginProps {
  authenticationStore: AuthenticationStore
  sessionStore?: SessionStore
  accountStore?: AccountStore
  history: any
  location: any
  form: any
}

@inject(Stores.AuthenticationStore, Stores.SessionStore, Stores.AccountStore)
@observer
class Login extends React.Component<ILoginProps> {
  state = {
    step: loginSteps.login,
    method: loginMethods.systemAccount as any,
    loginMethodsAllow: {
      allowSelfRegistration: false,
      isAppleAuthenticatorEnabled: false,
      isEmailProviderEnabled: true,
      isGoogleAuthenticatorEnabled: false,
      isMicrosoftAuthenticatorEnabled: false,
      isSmsProviderEnabled: false,
      useCaptchaOnRegistration: false,
    },
  }

  params = new URLSearchParams(window.location.search)

  async componentDidMount() {
    try {
      // ✅ KHÔNG init Firebase ở đây
      const res = await this.props.authenticationStore!.getMethod()

      this.setState({
        loginMethodsAllow: res.twoFactorLogin,
      })

      const otpStep = this.params.get("step")

      if (otpStep) {
        this.setState({
          method: loginMethods.verifyOTPLogin,
        })
      } else {
        localStorage.setItem("emailLogin", "")
      }
    } catch (err) {
      console.error("Init login page failed:", err)
    }
  }

  handleSubmit = async (values: any) => {
    if (!values) return

    const { loginModel } = this.props.authenticationStore!

    await this.props.authenticationStore!.login(values)

    sessionStorage.setItem("rememberMe", loginModel.rememberMe ? "1" : "0")

    const { state } = this.props.location
    window.location =
      state && state.from.pathname !== "/" ? state.from.pathname : "/"
  }

  public render() {
    const { method, loginMethodsAllow } = this.state
    const currentYear = new Date().getFullYear()

    return (
      <Row className="page-login">
        <Col xs={0} md={16} className="h-100 col-right">
          <span className="footer-copy-right">
            {`Copyright ${currentYear} © Bản quyền thuộc về ...`}
          </span>
        </Col>

        <Col xs={24} md={8} className="h-100 col-left">
          <Card bordered={false} className="h-100 pt-3">
            <div style={{ textAlign: "center" }}>
              <img
                style={{ width: 180 }}
                src="/assets/images/logo.png"
                alt="logo"
              />
              <br />
              <img src="../../../assets/images/auth/union.png" />
              <p className="mt-3 welcome-message">{L("Chào mừng")}</p>
            </div>

            <div className="text-center w-100">
              <div style={{ maxWidth: 360, margin: "auto" }}>
                {method === null && (
                  <>
                    {/* SOCIAL LOGIN (Firebase handled inside) */}
                    <SocialLogin
                      authenticationStore={this.props.authenticationStore}
                      loginMethodsAllow={loginMethodsAllow}
                    />

                    {loginMethodsAllow.isSmsProviderEnabled && (
                      <Button
                        className="w-100 my-1 text-left"
                        shape="round"
                        icon={<PhoneOutlined className="mx-3" />}
                        onClick={() =>
                          this.setState({
                            method: loginMethods.phoneNumber,
                          })
                        }
                      >
                        {L("LOGIN_METHOD_PHONE")}
                      </Button>
                    )}

                    {loginMethodsAllow.isEmailProviderEnabled && (
                      <Button
                        className="w-100 my-1 text-left"
                        shape="round"
                        icon={<MailOutlined className="mx-3" />}
                        onClick={() =>
                          this.setState({
                            method: loginMethods.systemAccount,
                          })
                        }
                      >
                        {L("LOGIN_METHOD_NORMAL")}
                      </Button>
                    )}
                  </>
                )}

                {method === loginMethods.phoneNumber && (
                  <PhoneLoginPanel
                    authenticationStore={this.props.authenticationStore}
                    history={this.props.history}
                    location={this.props.location}
                    handleBack={() => this.setState({ method: null })}
                  />
                )}

                {method === loginMethods.systemAccount &&
                  loginMethodsAllow.isEmailProviderEnabled && (
                    <SystemAccountLoginPanel
                      history={this.props.history}
                      location={this.props.location}
                      authenticationStore={this.props.authenticationStore}
                      handleBack={() => this.setState({ method: null })}
                    />
                  )}

                {method === loginMethods.verifyOTPLogin && (
                  <VerifyOTPLogin
                    code={this.params.get("otpAccessCode") || ""}
                    location={this.props.location}
                    authenticationStore={this.props.authenticationStore}
                    handleBack={() =>
                      this.setState({
                        method: loginMethods.systemAccount,
                      })
                    }
                  />
                )}

                <Row className="mb-3">
                  <Col span={24} style={{ textAlign: "center" }}>
                    <img
                      src="../../../assets/images/auth/union.png"
                      style={{ opacity: 0.5 }}
                    />
                  </Col>
                </Row>
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    )
  }
}

export default withRouter(Login)
