import { Badge, Col, Row, Tabs } from "antd"
import { useState } from "react"
import { L } from "@lib/abpUtility"

import { renderDateTime } from "@lib/helper"
import ImagesCarousel from "@scenes/projects/components/projectLayoutView/projectDetail/components/projectDetailView/components/imagesCarousel"
import CardQRcode from "@scenes/projects/components/projectLayoutView/projectDetail/components/projectDetailView/components/cardQRcode"
import UnitInfo from "./components/unitInfo"
type IProps = {
  detailData?: any
}

const tabKeys = {
  unitInfo: "UNIT_TAB_UNIT_INFO",
}
const UnitDetailView = ({ detailData }: IProps) => {
  const [tabActiveKey, setTabActiveKey] = useState<any>(tabKeys.unitInfo)

  const changeTab = (tabKey: string) => {
    setTabActiveKey(tabKey)
  }
  return (
    <div className="w-100 h-100 flex gap-2">
      <div style={{ width: 252 }} className="h-100">
        <Row
          gutter={[8, 8]}
          className={" h-100"}
          style={{ overflow: "visible auto" }}
        >
          <Col span={24}>
            <ImagesCarousel uniqueId={detailData?.uniqueId} />
          </Col>
          <Col span={24}>
            <span className="flex gap-2">
              <Badge
                status={`${detailData?.isOpenSales ? "success" : "error"}`}
              />
              {L(
                detailData?.isOpenSales
                  ? "UNIT_IS_OPEN_SALE"
                  : "UNIT_IS_NOT_OPEN_SALE"
              )}
            </span>
          </Col>

          <Col span={24}>
            {L(
              "LAST_UPDATE_IN_{0}",
              renderDateTime(
                detailData?.lastModificationTime ?? detailData?.creationTime
              )
            )}
          </Col>
          <Col span={24}>
            <CardQRcode qrValue={detailData?.website} />
          </Col>
        </Row>
      </div>
      <div className="h-100 flex-1" style={{ minWidth: 100 }}>
        <Tabs
          activeKey={tabActiveKey}
          onTabClick={changeTab}
          className={" h-100"}
        >
          <Tabs.TabPane tab={L(tabKeys.unitInfo)} key={tabKeys.unitInfo}>
            <UnitInfo detailData={detailData} />
          </Tabs.TabPane>
        </Tabs>
      </div>
    </div>
  )
}

export default UnitDetailView
