import { FrownOutlined } from "@ant-design/icons"
import { L } from "@lib/abpUtility"
import { Button } from "antd"
import React, { useState, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"

const exceptions = {
  undefined: {
    errorCode: "UNHANDLED_ERROR",
    errorTitle: "UNHANDLED_ERROR_TITLE",
  },
  "404": {
    errorCode: "404",
    errorTitle: "404_ERROR_TITLE",
  },
  "401": {
    errorCode: "401",
    errorTitle: "401_ERROR_TITLE",
  },
  "500": {
    errorCode: "500",
    errorTitle: "500_ERROR_TITLE",
  },
}

const NotFoundPage: React.FC<{ fromErrorBoundary?: boolean }> = ({
  fromErrorBoundary,
}) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [exception, setException] = useState<any>({})

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const type = params.get("type") || "undefined"
    setException(exceptions[type] || {})
    console.log(exception)
  }, [location.search])

  const handleBack = () => {
    if (fromErrorBoundary) {
      window.location.reload()
    } else {
      navigate("/")
    }
  }

  return (
    <div
      className="w-100 h-100 flex column center-items mt-30"
      style={{ lineHeight: 1.4 }}
    >
      <div style={{ fontSize: 150 }}>
        <FrownOutlined />
      </div>
      <div style={{ fontWeight: 700, fontSize: 60 }}>404</div>
      <div style={{ fontWeight: 600, fontSize: 28, marginBottom: 15 }}>
        Page not found
      </div>
      <Button type="primary" onClick={handleBack}>
        {L("Back to home")}
      </Button>
    </div>
  )
}

export default NotFoundPage
