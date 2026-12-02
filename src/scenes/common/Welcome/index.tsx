import React from "react"
import { Image, Row } from "antd"

import underMaintenance from "../../../assets/images/welcome.png"

const WelcomePage: React.FC<{}> = ({}) => {
  return (
    <Row style={{ marginTop: 120 }} gutter={[16, 16]}>
      <div className="w-100 d-flex flex-column align-items-center ">
        <div>
          <Image preview={false} width="528px" src={underMaintenance} />
        </div>
      </div>
    </Row>
  )
}

export default WelcomePage
