import { LeftOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { maskEmail, notifySuccess } from "@lib/helper"
import { Button, Col, Form, Input, Row } from "antd"
import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { validateMessages } from "../../../../lib/validation"
import AccountStore from "../../../../stores/accountStore"
import AuthenticationStore from "../../../../stores/authenticationStore"
import SessionStore from "../../../../stores/sessionStore"
import "./index.less"

export interface ILoginProps {
  authenticationStore?: AuthenticationStore
  sessionStore?: SessionStore
  accountStore?: AccountStore

  code?: string
  location: any
  handleBack: () => void
}

function VerifyOTPLogin(props: ILoginProps) {
  const formRef: any = React.createRef()
  const navigate = useNavigate()

  const [code, setCode] = React.useState(props.code || "")
  const [countdown, setCountdown] = React.useState(0) // <-- thêm state đếm ngược
  const [isPending, startTransition] = React.useTransition()
  const [isLoading, setIsLoading] = useState(false)

  const handleConfirmCode = async () => {
    const userNameOrEmailAddress = JSON.parse(
      localStorage.getItem("emailLogin") ?? ""
    )

    try {
      setIsLoading(true)
      await props.authenticationStore!.authenticateOTPEmail(
        userNameOrEmailAddress,
        props.authenticationStore?.sessionKey ?? "",
        code
      )
      window.location.href = "/booking"
    } catch (error) {
      console.error("OTP verification failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleResentOtp = async () => {
    // nếu đang đếm ngược thì không cho bấm
    if (countdown > 0) return
    startTransition(async () => {
      const emailLogin = JSON.parse(localStorage.getItem("emailLogin") ?? "")
      console.log("emailLogin", emailLogin)
      await props
        .authenticationStore!.sendOtpAuthenticationViaEmail(emailLogin ?? "")
        .then(() => {
          notifySuccess(
            L("Gửi thành công"),
            L(
              "Gửi mã OTP đến email {0}",
              emailLogin ? maskEmail(emailLogin) : ""
            )
          )
        })

      // bắt đầu đếm ngược 60 giây
      setCountdown(60)
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    })
  }

  return (
    <Form
      ref={formRef}
      onFinish={handleConfirmCode}
      validateMessages={validateMessages}
      layout={"vertical"}
    >
      <Row className="mt-3">
        <Col span={24} style={{ display: "flex", alignItems: "start" }}>
          <Button
            className="rounded"
            size="middle"
            icon={
              <LeftOutlined style={{ fontSize: "16px", color: "#d3a429" }} />
            }
            onClick={() => navigate("/account/login")}
          />
          <div className="ml-2">
            <div
              style={{
                color: "#961212",
                fontWeight: 600,
                fontSize: 20,
                display: "flex",
              }}
            >
              {L("Xác nhận OTP")}
            </div>
            <span className="d-flex">
              {L("Hệ thống đã gửi mã OTP đến Mail")}
            </span>
            <span style={{ fontWeight: 600, fontSize: 16, display: "flex" }}>
              {maskEmail(JSON.parse(localStorage.getItem("emailLogin") ?? ""))}
            </span>
          </div>
        </Col>

        <Col span={24} className="my-3">
          <div>
            <span className="text-danger">*</span>{" "}
            {L("Vui lòng nhập OTP để truy cập hệ thống")}
          </div>
          <Input.OTP value={code} onChange={(value) => setCode(value)} />
        </Col>

        <Col span={24} className="mt-3 p-1">
          <Button
            className="w-100"
            type="primary"
            shape="round"
            onClick={handleConfirmCode}
            loading={isLoading}
          >
            {L("Xác minh mã OTP")}
          </Button>
        </Col>

        <Col span={24} className="mt-3 p-1">
          <span style={{ fontWeight: 600, color: "#961212" }}>
            {L("Bạn không nhận được OTP ?")}{" "}
          </span>

          {isPending ? (
            <></>
          ) : (
            <span
              onClick={handleResentOtp}
              style={{
                fontWeight: 600,
                color: countdown > 0 ? "#999" : "#007AFF",
                cursor: countdown > 0 ? "not-allowed" : "pointer",
              }}
            >
              {countdown > 0
                ? `${L("Gửi lại sau")} ${countdown}s`
                : L("Gửi lại")}
            </span>
          )}
        </Col>
      </Row>
    </Form>
  )
}

export default VerifyOTPLogin
