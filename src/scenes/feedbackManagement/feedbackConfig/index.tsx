import React, { useState } from "react"
import { inject, observer } from "mobx-react"
import { Tabs } from "antd"
import { L } from "@lib/abpUtility"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import WfStatus from "./wfStatus"
import WfPriority from "./wfPriority"
import WfRole from "./wfRole"
import WfTracker from "./wfTracker"
import WfCustomfield from "./wfCustomfield"
import WfConfiguration from "./wfConfiguration"
import WfSLA from "./wfSLA"
import { moduleIds } from "@lib/appconst"

interface IProps {}

const tabKeys = {
  status: "TAB_FEEDBACK_STATUS",
  priority: "TAB_FEEDBACK_PRIORITY",
  role: "TAB_FEEDBACK_ROLE",
  type: "TAB_FEEDBACK_TYPE",
  customField: "TAB_FEEDBACK_CUSTOM_FIELD",
  setting: "TAB_FEEDBACK_SETTING",
  sla: "TAB_FEEDBACK_SLA",
}

const FeedbackConfig: React.FC<IProps> = inject(Stores.AppDataStore)(
  observer(({}) => {
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.status)

    const changeTab = (tabKey) => {
      setTabActiveKey(tabKey)
    }

    return (
      <div className="container-element">
        <Tabs
          activeKey={tabActiveKey}
          className="custom-tabs"
          onTabClick={changeTab}
        >
          <Tabs.TabPane tab={L(tabKeys.status)} key={tabKeys.status}>
            <WfStatus moduleId={moduleIds.feedback} />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.priority)} key={tabKeys.priority}>
            <WfPriority moduleId={moduleIds.feedback} />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.role)} key={tabKeys.role}>
            <WfRole moduleId={moduleIds.feedback} />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.type)} key={tabKeys.type}>
            <WfTracker moduleId={moduleIds.feedback} />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.customField)} key={tabKeys.customField}>
            <WfCustomfield moduleId={moduleIds.feedback} />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.setting)} key={tabKeys.setting}>
            <WfConfiguration moduleId={moduleIds.feedback} />
          </Tabs.TabPane>
          <Tabs.TabPane tab={L(tabKeys.sla)} key={tabKeys.sla}>
            <WfSLA moduleId={moduleIds.feedback} />
          </Tabs.TabPane>
        </Tabs>
      </div>
    )
  })
)
export default withRouter(FeedbackConfig)
