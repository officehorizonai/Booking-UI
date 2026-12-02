import { L, LMainMenu } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import { Card, Form, Tabs } from "antd"
import React, { useEffect, useRef, useState } from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import withRouter from "@components/Layout/Router/withRouter"
import MasterDataStore from "@stores/master-data/masterDataStore"
import AppConsts from "@lib/appconst"
import TradingInfo from "./tabInfo/TradingInfo"
import UserInTraddingFloor from "./TabUser/UserInTraddingFloor"
import TabAgencyMaster from "./tabAgencyMaster/TabAgencyMaster"
import AgencyMasterStore from "@stores/agencyMaster/agencyMasterStore"

const { formHorizontalLayout } = AppConsts

const tabKeys = {
  tabInfo: "TRADINGFLOOR_DETAI_TAB_INFO",
  tabUser: "TRADINGFLOOR_DETAI_TAB_USER",
  tabAgencyMaster: "TRADINGFLOOR_DETAI_TAB_AGENCY_MASTER",
}

export interface IProps {
  agencyMasterStore: AgencyMasterStore
  masterDataStore: MasterDataStore
  visible: boolean
  idDetail: any
  onCancel: () => void
}

const TradingFloorDetailDrawer = inject(
  Stores.AgencyMasterStore,
  Stores.MasterDataStore
)(
  observer((props: IProps) => {
    const formRef = useRef<any>(null)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabInfo)
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.idDetail)
        setIsEdit(props.idDetail ? false : true)
        getMasterData()
      }
    }, [props.visible])

    const getMasterData = async () => {
      await props.masterDataStore.filterEmployees({})
    }

    const getDetail = async (id) => {
      setTabActiveKey(tabKeys.tabInfo)
      if (id) {
        await props.agencyMasterStore.get(id)
      } else {
        await props.agencyMasterStore.init()
        formRef.current?.resetFields()
      }

      formRef.current?.setFieldsValue({
        ...props.agencyMasterStore.tradingFloorDetail,
      })
    }

    const changeTab = async (tabKey) => {
      setTabActiveKey(tabKey)
    }

    const handleSave = async () => {
      handleSaveInfo()
    }

    const handleSaveInfo = async () => {
      const values = await formRef.current?.validateFields()
      if (props.idDetail) {
        await props.agencyMasterStore.update({
          ...props.agencyMasterStore.tradingFloorDetail,
          ...values,
          ...values.location,
        })
      } else {
        await props.agencyMasterStore.create({
          ...values,
          ...values.location,
        })
      }
      handleClose()
    }

    const handleClose = () => {
      props.onCancel()
    }

    const { isLoading } = props.agencyMasterStore
    return (
      <>
        <CustomDrawer
          title={
            props.idDetail ? L("TRADINGFLOOR_DETAIL") : L("TRADINGFLOOR_CREATE")
          }
          visible={props.visible}
          onCreate={props.idDetail ? false : () => handleSave()}
          onEdit={props.idDetail ? () => setIsEdit(true) : false}
          onClose={handleClose}
          onSave={handleSave}
          isEdit={isEdit}
          isLoading={isLoading}
        >
          <Tabs
            activeKey={tabActiveKey}
            onTabClick={changeTab}
            className={" h-100"}
          >
            <Tabs.TabPane
              tab={LMainMenu(tabKeys.tabInfo)}
              key={tabKeys.tabInfo}
            >
              <Card>
                <Form
                  layout="horizontal"
                  ref={formRef}
                  validateMessages={validateMessages}
                  {...formHorizontalLayout}
                >
                  <TradingInfo
                    isEdit={isEdit}
                    tradingFloorDetail={
                      props.agencyMasterStore.tradingFloorDetail
                    }
                    employees={props.masterDataStore.employees}
                  />
                </Form>
              </Card>
            </Tabs.TabPane>
            <Tabs.TabPane
              disabled={!props.idDetail}
              tab={LMainMenu(tabKeys.tabUser)}
              key={tabKeys.tabUser}
            >
              <UserInTraddingFloor
                agencyMasterId={props.idDetail}
                tabActiveKey={tabActiveKey}
              />
            </Tabs.TabPane>
            <Tabs.TabPane
              disabled={!props.idDetail}
              tab={LMainMenu(tabKeys.tabAgencyMaster)}
              key={tabKeys.tabAgencyMaster}
            >
              <TabAgencyMaster
                agencyMasterId={props.idDetail}
                tabActiveKey={tabActiveKey}
              />
            </Tabs.TabPane>
          </Tabs>
        </CustomDrawer>
      </>
    )
  })
)
export default withRouter(TradingFloorDetailDrawer)
