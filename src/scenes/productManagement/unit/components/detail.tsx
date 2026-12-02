import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { Card, Tabs } from "antd"
import { L } from "@lib/abpUtility"
import UnitInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import UnitStore from "@stores/projects/unitStore"
import TabRelatedCart from "./tabRelatedCart"
import TabBookingInfo from "./tabBookingInfo"
import TabPriceHistory from "./tabPriceHistory"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import TabSalePolicy from "./tabSalePolicy"
import AuditLog from "@components/AuditLog"
const tabKeys = {
  tabUnitInfo: "UNIT_TAB_UNIT_INFO",
  tabDocuments: "UNIT_TAB_DOCUMENT",
  tabRelatedCart: "UNIT_TAB_RELATED_CART",
  tabBookingInfo: "UNIT_TAB_BOOKING_INFO",
  tabPolicy: "UNIT_TAB_POLICY",
  tabPriceHistory: "UNIT_TAB_PRICE_HISTORY",
  auditLog: "BOOKING_TAB_AUDITLOG",
}

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  unitStore: UnitStore
}

const CustomerDetailModal = inject(Stores.UnitStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabUnitInfo)
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
        getAuditLog()
      }
    }, [props.visible])
    const getAuditLog = async () => {
      if (props.id) props.unitStore.getAuditLog(props.id)
    }
    const getDetail = async (id?: number) => {
      if (!id) {
        await props.unitStore.createUnit()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.unitStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.unitStore.editUnit,
        })
      }
    }

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    const handleSave = async (id?) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = { ...res, id: id }
      }

      await props.unitStore.createOrUpdate(res)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.unitStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        ...props.unitStore.editUnit,
      })
      if (!id) {
        handleClose()
      }
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
      changeTab(tabKeys.tabUnitInfo)
    }

    const { visible } = props
    const { isLoading, editUnit, auditLogData } = props.unitStore

    return (
      <CustomDrawer
        title={L(editUnit?.unitName ?? L("DETAIL_HEADER_CUSTOMER"))}
        visible={visible}
        onCreate={props.id ? undefined : () => handleSave()}
        onClose={handleClose}
        onEdit={
          props.id
            ? () => {
                setIsEdit(true)
              }
            : undefined
        }
        onSave={() => handleSave(props.id)}
        isEdit={isEdit}
        isLoading={isLoading}
      >
        <Tabs
          activeKey={tabActiveKey}
          onTabClick={changeTab}
          className={" h-100"}
        >
          <Tabs.TabPane tab={L(tabKeys.tabUnitInfo)} key={tabKeys.tabUnitInfo}>
            <UnitInfo
              id={props.id}
              onClose={handleClose}
              visible={visible}
              isEdit={isEdit}
              formRef={formRef}
            />
          </Tabs.TabPane>

          {props.id && (
            <>
              <Tabs.TabPane
                tab={L(tabKeys.tabDocuments)}
                key={tabKeys.tabDocuments}
              >
                <Card>
                  <UploadMultipleDocument
                    maxFile={5}
                    maxSize={5}
                    totalSize={50}
                    moduleName={"FILES"} // Name module được cung cấp từ BE
                    parentId={editUnit?.uniqueId}
                  />
                </Card>
              </Tabs.TabPane>
              <Tabs.TabPane
                tab={L(tabKeys.tabRelatedCart)}
                key={tabKeys.tabRelatedCart}
              >
                <TabRelatedCart />
              </Tabs.TabPane>
              <Tabs.TabPane
                tab={L(tabKeys.tabBookingInfo)}
                key={tabKeys.tabBookingInfo}
              >
                <TabBookingInfo unitId={props.id} />
              </Tabs.TabPane>
              <Tabs.TabPane tab={L(tabKeys.tabPolicy)} key={tabKeys.tabPolicy}>
                <TabSalePolicy unitId={props.id} />
              </Tabs.TabPane>
              <Tabs.TabPane
                tab={L(tabKeys.tabPriceHistory)}
                key={tabKeys.tabPriceHistory}
              >
                <TabPriceHistory
                  tabKey={tabKeys.tabPriceHistory}
                  tabSelected={tabActiveKey}
                  unitId={props.id}
                />
              </Tabs.TabPane>
              <Tabs.TabPane tab={L(tabKeys.auditLog)} key={tabKeys.auditLog}>
                <Card>
                  <AuditLog dataTable={auditLogData} />
                </Card>
              </Tabs.TabPane>
            </>
          )}
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(CustomerDetailModal)
