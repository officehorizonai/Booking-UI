import { isGranted, L } from "@lib/abpUtility"
import { appPermissions } from "@lib/appconst"
import { getParamValue } from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import { Tabs } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import CommissionPolicy from "./commissionPolicy"
import RequestList from "./requestList"

type CommissionPolicyManagementProps = {
  appDataStore: AppDataStore
}

const tabKeys = {
  commissionPolicy: "TAB_COMMISSION_POLICY",
  requestList: "TAB_REQUEST_LIST",
}

const CommissionPolicyManagement = inject(Stores.AppDataStore)(
  observer((props: CommissionPolicyManagementProps) => {
    useEffect(() => {
      props.appDataStore.getListEmployee()
    }, [])

    const getDefaultTab = () => {
      if (isGranted(appPermissions.commission.read)) {
        return tabKeys.commissionPolicy
      }
      if (isGranted(appPermissions.commissionRequest.read)) {
        return tabKeys.requestList
      }
      return tabKeys.commissionPolicy
    }

    const [tabActiveKey, setTabActiveKey] = useState(getDefaultTab())

    // Handle URL params to determine which tab to show
    useEffect(() => {
      const params: any = getParamValue(window.location.search)

      if (
        params?.requestId &&
        isGranted(appPermissions.commissionRequest.read)
      ) {
        setTabActiveKey(tabKeys.requestList)
      } else if (
        params?.policyId &&
        isGranted(appPermissions.commission.read)
      ) {
        setTabActiveKey(tabKeys.commissionPolicy)
      }
    }, [])

    useEffect(() => {
      const currentTab = tabActiveKey
      const hasCommissionPermission = isGranted(appPermissions.commission.read)
      const hasRequestPermission = isGranted(
        appPermissions.commissionRequest.read
      )

      if (currentTab === tabKeys.commissionPolicy && !hasCommissionPermission) {
        if (hasRequestPermission) {
          setTabActiveKey(tabKeys.requestList)
        }
      } else if (currentTab === tabKeys.requestList && !hasRequestPermission) {
        if (hasCommissionPermission) {
          setTabActiveKey(tabKeys.commissionPolicy)
        }
      }
    }, [tabActiveKey])

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    return (
      <>
        <div className="container-element">
          <Tabs activeKey={tabActiveKey} onTabClick={changeTab}>
            {isGranted(appPermissions.commission.read) && (
              <Tabs.TabPane
                tab={L(tabKeys.commissionPolicy)}
                key={tabKeys.commissionPolicy}
              >
                <CommissionPolicy
                  tabKey={tabKeys.commissionPolicy}
                  tabSelected={tabActiveKey}
                />
              </Tabs.TabPane>
            )}
            {isGranted(appPermissions.commissionRequest.read) && (
              <Tabs.TabPane
                tab={L(tabKeys.requestList)}
                key={tabKeys.requestList}
              >
                <RequestList
                  tabKey={tabKeys.requestList}
                  tabSelected={tabActiveKey}
                  appDataStore={props.appDataStore}
                />
              </Tabs.TabPane>
            )}
          </Tabs>
        </div>
      </>
    )
  })
)

export default CommissionPolicyManagement
