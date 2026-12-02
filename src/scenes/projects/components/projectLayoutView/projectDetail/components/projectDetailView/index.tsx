import { Badge, Col, Row, Tabs } from "antd"
import ProjectInfo from "./components/projectInfo"
import { useState } from "react"
import { isGranted, L } from "@lib/abpUtility"
import ImagesCarousel from "./components/imagesCarousel"
import { renderDateTime } from "@lib/helper"
import CardQRcode from "./components/cardQRcode"
import ProjectUnit from "../../../projectSubTab/tabProjectUnit"
import TabProjectCart from "../../../projectSubTab/tabProjectCart"
import TabProjectConfig from "../../../projectSubTab/tabProjectConfig"
import TabProjectBooking from "../../../projectSubTab/tabProjectBooking"
import TabProjectContract from "../../../projectSubTab/tabProjectContract"
import ProjectUserAssign from "../../../projectSubTab/tabUserAssign"
import { appPermissions } from "@lib/appconst"

type IProps = {
  detailData?: any
}

const tabKeys = {
  projectInfo: "PROJECT_TAB_PROJECT_INFO",
  product: "PROJECT_TAB_PRODUCT",
  cart: "PROJECT_TAB_CART",
  booking: "PROJECT_TAB_BOOKING",
  contract: "PROJECT_TAB_CONTRACT",
  config: "PROJECT_TAB_CONFIG",
  pinkBookProgress: "PROJECT_TAB_PINK_BOOK_PROGRESS",
  tabUserAssign: "PROJECT_TAB_USER_ASSIGN",
}
const ProjectDetailView = ({ detailData }: IProps) => {
  const [tabActiveKey, setTabActiveKey] = useState<any>(tabKeys.projectInfo)

  const changeTab = (tabKey: string) => {
    setTabActiveKey(tabKey)
  }
  return (
    <div className="w-100 h-100 flex gap-2">
      <div style={{ width: 252 }} className="h-100">
        <Row
          gutter={[8, 8]}
          className={"max-h-100 h-fit"}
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
                  ? "PROJECT_IS_OPEN_SALE"
                  : "PROJECT_IS_NOT_OPEN_SALE"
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
          <Tabs.TabPane tab={L(tabKeys.projectInfo)} key={tabKeys.projectInfo}>
            <ProjectInfo detailData={detailData} />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.product)} key={tabKeys.product}>
            <ProjectUnit
              tabKey={tabKeys.product}
              tabSelected={tabActiveKey}
              projectId={detailData?.id}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.cart)} key={tabKeys.cart}>
            <TabProjectCart
              tabKey={tabKeys.cart}
              tabSelected={tabActiveKey}
              projectId={detailData?.id}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.booking)} key={tabKeys.booking}>
            <TabProjectBooking
              tabKey={tabKeys.booking}
              tabSelected={tabActiveKey}
              projectId={detailData?.id}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.contract)} key={tabKeys.contract}>
            <TabProjectContract
              tabKey={tabKeys.contract}
              tabSelected={tabActiveKey}
              projectId={detailData?.id}
            />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.config)} key={tabKeys.config}>
            <TabProjectConfig projectId={detailData?.id} />
          </Tabs.TabPane>
          {/* <Tabs.TabPane
            tab={L(tabKeys.pinkBookProgress)}
            key={tabKeys.pinkBookProgress}
          ></Tabs.TabPane> */}
          {isGranted(appPermissions.masterData.project_AssignUser) && (
            <Tabs.TabPane
              tab={L(tabKeys.tabUserAssign)}
              key={tabKeys.tabUserAssign}
            >
              <ProjectUserAssign
                tabKey={tabKeys.tabUserAssign}
                tabSelected={tabActiveKey}
                projectId={detailData?.id}
              />
            </Tabs.TabPane>
          )}
        </Tabs>
      </div>
    </div>
  )
}

export default ProjectDetailView
