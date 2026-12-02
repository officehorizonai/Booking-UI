import * as React from "react"

import { AppComponentListBase } from "@components/AppComponentBase"
import { L } from "@lib/abpUtility"
import { Tabs } from "antd"
import { inject, observer } from "mobx-react"
import TabLanguage from "./tabLanguage"
import Role from "./tabRole"
import User from "./tabUser"

import { appPermissions } from "@lib/appconst"
import AppSetting from "@scenes/appSetting/AppSetting"
import { GetRoles } from "@services/administrator/user/dto/getRolesOuput"
import UserStore from "@stores/administrator/userStore"
import Stores from "@stores/storeIdentifier"
import CommissionWBS from "./commissionWBS"
import ContractEventFlow from "./contractEventFlow"
import TabTeam from "./tabTeam"
import TemplateMailAndSms from "./templateMailAndSms"
import TemplatePrints from "./templatePrints"
export interface ISettingsProps {
  userStore: UserStore
}

export interface ISettingsState {
  listRole: any[]
  tabActiveKey: any
}
const tabKeys = {
  tabUser: "TAB_USER",
  tabRole: "TAB_ROLE",
  tabLanguage: "TAB_LANGUAGE",
  tabDepartment: "TAB_DEPARTMENT",
  contractEventFlow: "TAB_CONTRACT_EVENT_FLOW",
  systemConfig: "TAB_SYSTEM_CONFIG",
  templateTabEmail: "TEMPLATE_TAB_SETUP_EMAIL",
  printTemplate: "TAB_PRINT_TEMPLATE",
  commissionWBS: "TAB_COMMISSION_WBS",
}
@inject(Stores.UserStore)
@observer
class Settings extends AppComponentListBase<ISettingsProps, ISettingsState> {
  formRef: any = React.createRef()
  state = {
    tabActiveKey: tabKeys.tabUser,
    listRole: [] as any,
  }
  async componentDidMount() {
    await this.props.userStore.getRoles()
    await this.props.userStore.getTeam("")

    const listRoleFilter = this.props.userStore.roles.map((x: GetRoles) => {
      return { label: x.displayName, value: x.id }
    })
    await this.setState({ listRole: listRoleFilter })
  }
  changeTab = (tabKey) => {
    this.setState({ tabActiveKey: tabKey })
  }
  public render() {
    return (
      <>
        <div className="container-element">
          <Tabs
            activeKey={this.state.tabActiveKey}
            onTabClick={this.changeTab}
            className="custom-tabs"
          >
            {this.isGranted(appPermissions.roles.page) && (
              <Tabs.TabPane tab={L(tabKeys.tabRole)} key={tabKeys.tabRole}>
                <Role />
              </Tabs.TabPane>
            )}
            {this.isGranted(appPermissions.teams.page) && (
              <Tabs.TabPane
                tab={L(tabKeys.tabDepartment)}
                key={tabKeys.tabDepartment}
              >
                <TabTeam />
              </Tabs.TabPane>
            )}
            {this.isGranted(appPermissions.staff.page) && (
              <Tabs.TabPane tab={L(tabKeys.tabUser)} key={tabKeys.tabUser}>
                <User listRoleFilter={this.state.listRole} />
              </Tabs.TabPane>
            )}

            {this.isGranted(appPermissions.languages.page) && (
              <Tabs.TabPane
                tab={L(tabKeys.tabLanguage)}
                key={tabKeys.tabLanguage}
              >
                <TabLanguage />
              </Tabs.TabPane>
            )}
            <Tabs.TabPane
              tab={L(tabKeys.contractEventFlow)}
              key={tabKeys.contractEventFlow}
            >
              <ContractEventFlow />
            </Tabs.TabPane>
            <Tabs.TabPane
              tab={L(tabKeys.systemConfig)}
              key={tabKeys.systemConfig}
            >
              <AppSetting />
            </Tabs.TabPane>

            {this.isGranted(appPermissions.setting.viewEmailTemplate) && (
              <Tabs.TabPane
                tab={L(tabKeys.templateTabEmail)}
                key={tabKeys.templateTabEmail}
              >
                <TemplateMailAndSms />
              </Tabs.TabPane>
            )}
            {this.isGranted(appPermissions.setting.viewPrintingTemplate) && (
              <Tabs.TabPane
                tab={L(tabKeys.printTemplate)}
                key={tabKeys.printTemplate}
              >
                <TemplatePrints />
              </Tabs.TabPane>
            )}
            {this.isGranted(appPermissions.commissionWBS.read) && (
              <Tabs.TabPane
                key={tabKeys.commissionWBS}
                tab={L(tabKeys.commissionWBS)}
              >
                <CommissionWBS />
              </Tabs.TabPane>
            )}
          </Tabs>
        </div>
      </>
    )
  }
}

export default Settings
