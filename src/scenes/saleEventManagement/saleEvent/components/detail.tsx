import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { Card, Tabs } from "antd"
import { L } from "@lib/abpUtility"
import SaleEventInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import SaleEventStore from "@stores/saleEvent/saleEventStore"
import AuditLog from "@components/AuditLog"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
const tabKeys = {
  saleEventInfo: "SALE_EVENT_TAB_SALE_EVENT_INFO",
  tabDocuments: "SALE_EVENT_TAB_DOCUMENT",
  tabAuditLog: "SALE_EVENT_TAB_AUDIT_LOG",
}

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  saleEventStore: SaleEventStore
}

const CustomerDetailModal = inject(Stores.SaleEventStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.saleEventInfo)
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
        getAuditLog()
      }
    }, [props.visible])

    const getAuditLog = async () => {
      if (props.id) props.saleEventStore.getAuditLog(props.id)
    }

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.saleEventStore.newDetail()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.saleEventStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.saleEventStore.detailData,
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

      await props.saleEventStore.createOrUpdate(res)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.saleEventStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        ...props.saleEventStore.detailData,
      })
      if (!id) {
        handleClose()
      }
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
      changeTab(tabKeys.saleEventInfo)
    }

    const { visible } = props
    const { isLoading, detailData, auditLogData } = props.saleEventStore

    return (
      <CustomDrawer
        title={L(detailData?.fullName ?? L("DETAIL_HEADER_CUSTOMER"))}
        visible={visible}
        onCreate={props.id ? false : () => handleSave()}
        onClose={handleClose}
        onEdit={props.id ? () => setIsEdit(true) : false}
        onSave={() => handleSave(props.id)}
        isEdit={isEdit}
        isLoading={isLoading}
      >
        <Tabs
          activeKey={tabActiveKey}
          onTabClick={changeTab}
          className={" h-100"}
        >
          <Tabs.TabPane
            tab={L(tabKeys.saleEventInfo)}
            key={tabKeys.saleEventInfo}
          >
            <SaleEventInfo
              id={props.id}
              onClose={handleClose}
              visible={visible}
              isEdit={isEdit}
              formRef={formRef}
              detailData={detailData}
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
                    parentId={detailData?.uniqueId}
                  />
                </Card>
              </Tabs.TabPane>

              <Tabs.TabPane
                tab={L(tabKeys.tabAuditLog)}
                key={tabKeys.tabAuditLog}
              >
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
