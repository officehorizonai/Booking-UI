import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"
import { Card, Col, Row } from "antd"
import { renderDateTime } from "@lib/helper"

type Props = {
  data: any
  visible: boolean
  onClose: () => void
}

const ViewDetailDataSync = inject()(
  observer((props: Props) => {
    const renderRequestPayloadJson = () => {
      if (props.data) {
        const dataJson = JSON.parse(props?.data?.requestPayloadJson)
        if (dataJson) {
          return (
            <pre
              style={{
                background: "linear-gradient(180deg,#1e1e2f,#151521)",
                color: "#e6eef6",
                padding: "16px 20px",
                borderRadius: "10px",
                fontSize: 14,
                fontFamily:
                  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
                lineHeight: 1.5,
                overflowX: "auto",
                boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {JSON.stringify(dataJson, null, 2)}
            </pre>
          )
        }
      }
      return <div>{L("NO_DATA")}</div>
    }

    const renderResponsePayloadJson = () => {
      let dataJson = null
      if (props.data) {
        try {
          dataJson = JSON.parse(props?.data?.responsePayloadJson)
        } catch (e) {
          dataJson = props?.data?.responsePayloadJson ?? ""
        }
        if (dataJson) {
          return (
            <pre
              style={{
                background: "linear-gradient(180deg,#1e1e2f,#151521)",
                color: "#e6eef6",
                padding: "16px 20px",
                borderRadius: "10px",
                fontSize: 14,
                fontFamily:
                  "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
                lineHeight: 1.5,
                overflowX: "auto",
                boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {JSON.stringify(dataJson, null, 2)}
            </pre>
          )
        }
      }
      return <div>{dataJson}</div>
    }

    return (
      <CustomDrawer
        title={L("DETAIL_HEADER_MANAGER_SYNC")}
        visible={props.visible}
        onClose={props.onClose}
      >
        <Card className="mt-2 ml-2 mr-2">
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <div>{L("MANAGER_SYNC_CREATED_BY")}</div>
              <div>{props?.data?.syncUser?.displayName}</div>
            </Col>
            <Col span={12}>
              <div>{L("MANAGER_SYNC_DATE_CREATED")}</div>
              <div>{renderDateTime(props?.data?.creationTime)}</div>
            </Col>
          </Row>
        </Card>

        <Row style={{ padding: 16 }} gutter={[16, 16]}>
          <Col span={12} style={{ fontWeight: "bold", marginBottom: 8 }}>
            <Card style={{ height: "100%" }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                {L("MANAGER_SYNC_REQUEST_PAYLOAD")}
              </div>
              {renderRequestPayloadJson()}
            </Card>
          </Col>

          <Col span={12} style={{ fontWeight: "bold", marginBottom: 8 }}>
            <Card style={{ height: "100%" }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                {L("MANAGER_SYNC_RESPONSE_PAYLOAD")}
              </div>
              {renderResponsePayloadJson()}
            </Card>
          </Col>
        </Row>
      </CustomDrawer>
    )
  })
)

export default withRouter(ViewDetailDataSync)
