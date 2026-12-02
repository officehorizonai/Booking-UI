import React, { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { Button, Card, Form, Tabs } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import CustomerInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import CustomerStore from "@stores/customer/customerStore"
import TabOpportunity from "./tabOpportunity"
import TabContract from "./tabContract"
import { ActivityModuleEnum } from "@lib/enum"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import TableActivity from "@scenes/activity/tableActivity"
import { appPermissions } from "@lib/appconst"

const tabKeys = {
  tabCustomerInfo: "CUSTOMER_TAB_CUSTOMER_INFO",
  tabActivity: "CUSTOMER_TAB_CUSTOMER_ACTIVITY",
  tabDocuments: "CUSTOMER_TAB_DOCUMENT",
  tabOpportunity: "CUSTOMER_TAB_OPPORTUNITY",
  tabContract: "CUSTOMER_TAB_CONTRACT",
}

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  customerStore: CustomerStore
}

const CustomerDetailModal = inject(Stores.CustomerStore)(
  observer((props: Props) => {
    const [formRef] = Form.useForm()

    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabCustomerInfo)
    const [isEdit, setIsEdit] = useState(false)
    const [files, setFiles] = useState<Array<any>>([])
    const [isViewFull, setIsViewFull] = useState(false)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
        setFiles([])
        if (props.paramValue?.IsContract === 1) {
          changeTab(tabKeys.tabContract)
        }
      } else {
        setIsViewFull(false)
      }
    }, [props.visible])

    const getDetail = async (id?: number, isShowFull = false) => {
      if (!id) {
        await props.customerStore.newCustomer()
        formRef.resetFields()
        formRef.setFieldsValue({
          nationalityId: 232,
        })
        setIsEdit(true)
      } else {
        await props.customerStore.get(id, isShowFull)

        formRef.setFieldsValue({
          ...props.customerStore.detailData,
        })
      }
    }

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    const handleSave = async (id?: number) => {
      await formRef.validateFields()
      const formValues = formRef.getFieldsValue()

      let res = formValues
      if (id) {
        res = { ...res, id }
      }

      await props.customerStore.createOrUpdate(res, files)
      await props.onOk()
      setIsEdit(false)
      setIsViewFull(false)

      if (id) {
        await props.customerStore.get(props.id)
        formRef.setFieldsValue({
          ...props.customerStore.detailData,
        })
      } else {
        handleClose()
      }
    }

    const changeFile = (fileList) => {
      setFiles(fileList)
    }
    const handleClose = () => {
      formRef.resetFields()
      props.onCancel()
      changeTab(tabKeys.tabCustomerInfo)
    }

    const { visible } = props
    const { isLoading, detailData } = props.customerStore

    return (
      <CustomDrawer
        title={L(detailData?.fullName ?? L("DETAIL_HEADER_CUSTOMER"))}
        visible={visible}
        onCreate={props.id ? undefined : () => handleSave()}
        onClose={handleClose}
        onEdit={
          props.id
            ? () => {
              getDetail(props.id, true)
              setIsViewFull(true)
              setIsEdit(true)
            }
            : undefined
        }
        onSave={() => handleSave(props.id)}
        isEdit={isEdit}
        isLoading={isLoading}
        extraAction={
          <>
            {!isViewFull &&
              props.id &&
              isGranted(appPermissions.customer.viewFull) && (
                <Button
                  type="primary"
                  onClick={() => {
                    setIsViewFull(true)
                    getDetail(props.id, true)
                  }}
                >
                  {L("BTN_VIEW_FULL")}
                </Button>
              )}
          </>
        }
        updatePermission={isGranted(appPermissions.customer.update)}
      >
        <Tabs
          activeKey={tabActiveKey}
          onTabClick={changeTab}
          className={" h-100"}
        >
          <Tabs.TabPane
            tab={L(tabKeys.tabCustomerInfo)}
            key={tabKeys.tabCustomerInfo}
          >
            <CustomerInfo
              id={props.id}
              onClose={handleClose}
              visible={visible}
              isEdit={isEdit}
              formRef={formRef}
              detailData={props.customerStore.detailData}
              changeFile={changeFile}
            />
          </Tabs.TabPane>

          {props.id && (
            <>
              <Tabs.TabPane
                tab={L(tabKeys.tabActivity)}
                key={tabKeys.tabActivity}
              >
                <TableActivity
                  tabKey={tabKeys.tabActivity}
                  tabSelected={tabActiveKey}
                  id={props.id}
                  module={ActivityModuleEnum.CUSTOMER}
                />
              </Tabs.TabPane>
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
                tab={L(tabKeys.tabOpportunity)}
                key={tabKeys.tabOpportunity}
              >
                <TabOpportunity customerId={props.id} />
              </Tabs.TabPane>
              <Tabs.TabPane
                tab={L(tabKeys.tabContract)}
                key={tabKeys.tabContract}
              >
                <TabContract
                  customerId={props.id}
                  tabKey={tabKeys.tabContract}
                  tabSelected={tabActiveKey}
                />
              </Tabs.TabPane>
            </>
          )}
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(CustomerDetailModal)
