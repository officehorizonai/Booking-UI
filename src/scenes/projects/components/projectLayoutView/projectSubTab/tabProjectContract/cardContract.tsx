import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { Card, Col, Row } from "antd"
import { useEffect } from "react"
import { ReactComponent as Building } from "@assets/icons/office-building.svg"
import { MenuOutlined } from "@ant-design/icons"
import { formatNumber, StatusTag } from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"

type IProps = {
  contractData: any
  appDataStore: AppDataStore
}
const CardContract = inject(Stores.AppDataStore)(
  observer(({ contractData = {}, ...props }: IProps) => {
    useEffect(() => {}, [])

    return (
      <Card>
        <Row gutter={[8, 8]}>
          <Col span={12}>
            <span className="text-semi-bold">
              [{contractData?.booking?.cart?.name}] - {contractData?.code}
            </span>
          </Col>
          <Col span={12} className="text-right">
            <StatusTag value={"CHƯA CÓ"} />
          </Col>
          <Col span={16}>{contractData?.contractType?.name ?? "--"}</Col>
          <Col span={8} className="text-right">
            {contractData?.contractCustomers[0]?.customerName ?? "--"}
          </Col>
          <Col span={12}>
            [{contractData?.unit?.fullUnitCode ?? "--"}]{" "}
            {contractData?.unit?.unitName ?? "--"}
          </Col>
          <Col span={12} className="text-right text-semi-bold text-green">
            {L("UNIT_CART_DOP_PRICE")}
            {formatNumber(contractData?.booking?.depositAmountForBooking)} VNĐ
          </Col>

          <Col span={12}>
            <div className="flex gap-2">
              <span>
                <Building /> {contractData?.unit?.tower?.name}
              </span>
              <span>
                <MenuOutlined className="text-primary" />
                {contractData?.unit?.unitFloor[0]?.floorName}
              </span>
            </div>
          </Col>
          <Col span={12} className="text-right text-semi-bold color-blue">
            {L("UNIT_CART_LUF_PRICE")}
            {formatNumber(contractData?.unit?.landUseFee)} VNĐ
          </Col>
          <Col span={12}>
            <div className="flex gap-2"></div>
          </Col>
          <Col span={12} className="text-right text-semi-bold text-primary">
            {L("UNIT_CART_NET_PRICE")}
            {formatNumber(contractData?.unit?.price)} VNĐ
          </Col>
        </Row>
      </Card>
    )
  })
)

export default withRouter(CardContract)
