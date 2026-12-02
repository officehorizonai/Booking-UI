import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import PromotionProgram from "./promotionProgram"
import SalePolicy from "./salePolicy"
import PromotionProgramSpecial from "./promotionProgramSpecial"
import { appPermissions } from "@lib/appconst"
import PaymentScheduleData from "./paymentSchedule"
import LoanProgramPage from "./loanProgram"
interface IProps {}

const tabKeys = {
  salePolicy: "TAB_SALE_POLICY",
  promotionProgram: "TAB_PROMOTION_PROGRAM",
  configPaymentSchedule: "TAB_CONFIG_PAYMENT_SCHEDULE",
  promotionProgramSpecial: "TAB_PROMOTION_PROGRAM_SPECIAL",
  paymentSchedule: "TAB_PAYMENT_SCHEDULE",
  LoanProgram: "TAB_LOAN_PROGRAM",
}

const SalePolicyManagement: React.FC<IProps> = inject()(
  observer((props: IProps) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.salePolicy)

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    return (
      <>
        <div className="container-element">
          <Tabs
            activeKey={tabActiveKey}
            className="custom-tabs"
            onTabClick={changeTab}
          >
            <Tabs.TabPane tab={L(tabKeys.salePolicy)} key={tabKeys.salePolicy}>
              <SalePolicy
                tabKey={tabKeys.salePolicy}
                tabSelected={tabActiveKey}
              />
            </Tabs.TabPane>

            {isGranted(appPermissions.promotionProgram.page) && (
              <Tabs.TabPane
                tab={L(tabKeys.promotionProgram)}
                key={tabKeys.promotionProgram}
              >
                <PromotionProgram />
              </Tabs.TabPane>
            )}
            {/* <Tabs.TabPane
              tab={L(tabKeys.configPaymentSchedule)}
              key={tabKeys.configPaymentSchedule}
            >
              <ConfigPaymentSchedule />
            </Tabs.TabPane> */}
            {isGranted(appPermissions.loanProgram.page) && (
              <Tabs.TabPane
                tab={L(tabKeys.LoanProgram)}
                key={tabKeys.LoanProgram}
              >
                <LoanProgramPage />
              </Tabs.TabPane>
            )}
            {isGranted(appPermissions.specialPromotionProgram.page) && (
              <Tabs.TabPane
                tab={L(tabKeys.promotionProgramSpecial)}
                key={tabKeys.promotionProgramSpecial}
              >
                <PromotionProgramSpecial />
              </Tabs.TabPane>
            )}
            {isGranted(appPermissions.paymentSchedule.page) && (
              <Tabs.TabPane
                tab={L(tabKeys.paymentSchedule)}
                key={tabKeys.paymentSchedule}
              >
                <PaymentScheduleData />
              </Tabs.TabPane>
            )}
          </Tabs>
        </div>
      </>
    )
  })
)

export default SalePolicyManagement
