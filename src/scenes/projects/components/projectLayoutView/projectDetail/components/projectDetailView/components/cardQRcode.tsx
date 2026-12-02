import React from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { Card, Empty, QRCode } from "antd"

interface IProps {
  qrValue: any
}

const CardQRcode: React.FC<IProps> = ({ qrValue, ...props }) => {
  return (
    <Card>
      {qrValue ? (
        <>
          <div>
            <QRCode style={{ width: "auto", height: "auto" }} value={qrValue} />
          </div>
          <div>
            <a
              target="_blank"
              href={qrValue}
              className="text-truncate-1 text-center"
            >
              {qrValue}
            </a>
          </div>
        </>
      ) : (
        <Empty />
      )}
    </Card>
  )
}

export default withRouter(CardQRcode)
