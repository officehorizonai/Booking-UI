import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { Card, Tabs } from "antd"
import { L } from "@lib/abpUtility"
import InquiryInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { moduleNames } from "@lib/appconst"
import FileUploadV2 from "@components/FileUploadV2"
import InquiryStore from "@stores/communication/inquiryStore"
import TabUnitMatching from "./tabUnitMatching"
import { ActivityModuleEnum } from "@lib/enum"
import TableActivity from "@scenes/activity/tableActivity"
const tabKeys = {
  tabCustomerInfo: "INQUIRY_TAB_INQUIRY_INFO",
  tabUnitMatching: "INQUIRY_TAB_UNIT_MATCHING",
  tabActivity: "INQUIRY_TAB_INQUIRY_ACTIVITY",
  tabDocuments: "INQUIRY_TAB_DOCUMENT",
}

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  inquiryStore: InquiryStore
}

const InquiryDetailModal = inject(Stores.InquiryStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabCustomerInfo)
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.inquiryStore.isCreate()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.inquiryStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.inquiryStore.inquiryDetail,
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

      await props.inquiryStore.createOrUpdate(res)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.inquiryStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        ...props.inquiryStore.inquiryDetail,
      })
      if (!id) {
        handleClose()
      }
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
      changeTab(tabKeys.tabCustomerInfo)
    }

    const { visible } = props
    const { isLoading, inquiryDetail } = props.inquiryStore

    return (
      <CustomDrawer
        title={L(inquiryDetail?.inquiryName ?? L("DETAIL_HEADER_INQUIRY"))}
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
          <Tabs.TabPane
            tab={L(tabKeys.tabCustomerInfo)}
            key={tabKeys.tabCustomerInfo}
          >
            <InquiryInfo
              id={props.id}
              onClose={handleClose}
              visible={visible}
              isEdit={isEdit}
              formRef={formRef}
              detailData={inquiryDetail}
            />
          </Tabs.TabPane>

          {props.id && (
            <>
              <Tabs.TabPane
                tab={L(tabKeys.tabUnitMatching)}
                key={tabKeys.tabUnitMatching}
              >
                <TabUnitMatching inquiryId={props.id} />
              </Tabs.TabPane>

              <Tabs.TabPane
                tab={L(tabKeys.tabActivity)}
                key={tabKeys.tabActivity}
              >
                <TableActivity
                  tabKey={tabKeys.tabActivity}
                  tabSelected={tabActiveKey}
                  id={props.id}
                  module={ActivityModuleEnum.INQUIRY}
                />
              </Tabs.TabPane>
              <Tabs.TabPane
                tab={L(tabKeys.tabDocuments)}
                key={tabKeys.tabDocuments}
              >
                <Card>
                  <FileUploadV2
                    parentId={inquiryDetail?.uniqueId}
                    moduleId={moduleNames.inquiry}
                    maxFile={10}
                    maxSize={10}
                    totalSize={50}
                  />
                </Card>
              </Tabs.TabPane>
            </>
          )}
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(InquiryDetailModal)
