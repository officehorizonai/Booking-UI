import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { Card, Col, Row } from "antd"
import { useEffect } from "react"
import { ReactComponent as Building } from "@assets/icons/office-building.svg"
import {
  FileTextOutlined,
  InboxOutlined,
  MenuOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons"
import { formatNumber, StatusTag } from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"

type IProps = {
  unitData: any
  appDataStore: AppDataStore
}
const CardUnit = inject(Stores.AppDataStore)(
  observer(({ unitData = {}, ...props }: IProps) => {
    useEffect(() => {}, [])
    const {
      appDataStore: { unitStatus },
    } = props
    const thisStatus = unitStatus?.find(
      (item) => item.id === unitData?.statusId
    )
    return (
      <Card>
        <Row gutter={[8, 8]}>
          <Col span={12}>
            <span>{unitData?.unitName}</span>
          </Col>
          <Col span={12} className="text-right">
            <StatusTag
              value={thisStatus?.name}
              color={thisStatus?.color}
              backgroundColor={thisStatus?.backgroundColor}
            />
          </Col>
          <Col span={12}>
            <div className="flex gap-2">
              <span>
                <Building /> {unitData?.tower?.name}
              </span>
              <span>
                <MenuOutlined className="text-primary" />
                {unitData?.unitFloor[0]?.floorName}
              </span>
            </div>
          </Col>
          <Col span={12} className="text-right text-semi-bold color-blue">
            {L("UNIT_CART_LUF_PRICE")}
            {formatNumber(unitData?.landUseFee)} VNĐ
          </Col>
          <Col span={12}>
            <div className="flex gap-2">
              <span>
                <ShoppingCartOutlined className="text-primary" />
                {formatNumber(unitData?.totalCarts)}
              </span>
              <span>
                <InboxOutlined className="text-primary" />
                {formatNumber(unitData?.totalBookings)}
              </span>
              <span>
                <FileTextOutlined className="text-primary" />
                {formatNumber(unitData?.totalContracts)}
              </span>
            </div>
          </Col>
          <Col span={12} className="text-right text-semi-bold text-primary">
            {L("UNIT_CART_NET_PRICE")}
            {formatNumber(unitData?.price)} VNĐ
          </Col>
        </Row>
      </Card>
    )
  })
)

export default withRouter(CardUnit)
