import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { Card, Tabs } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import FeedbackInfo from "./tabInfoKiboOne"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { appPermissions, moduleIds } from "@lib/appconst"
import FeedbackStore from "@stores/feedback/feedbackStore"
import CommentList from "@components/CommentList"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
const tabKeys = {
  tabCustomerInfo: "FEEDBACK_TAB_FEEDBACK_INFO",
  internalComment: "FEEDBACK_TAB_INTERNAL_COMMENT",

  tabDocuments: "FEEDBACK_TAB_DOCUMENT",
}

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  feedbackStore: FeedbackStore
}

const FeedbackDetailModal = inject(Stores.FeedbackStore)(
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

    const getDetail = async (id?: any) => {
      if (id) {
        await props.feedbackStore.get(id)
        formRef.current?.setFieldsValue({
          ...props.feedbackStore.detailData,
        })
      } else {
        props.feedbackStore.initDetail()
        formRef.current?.resetFields()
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

      await props.feedbackStore.createOrUpdate(res)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.feedbackStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        // ...props.feedbackStore.editActivity,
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
    const { isLoading, detailData } = props.feedbackStore

    return (
      <CustomDrawer
        title={L(detailData?.name ?? L("DETAIL_HEADER_FEEDBACK"))}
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
        updatePermission={isGranted(appPermissions.contact.update)}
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
            <FeedbackInfo
              id={props.id}
              workFlowId={detailData.workflow?.id}
              onClose={handleClose}
              visible={visible}
              isEdit={isEdit}
              formRef={formRef}
              detailData={detailData}
            />
          </Tabs.TabPane>
          <Tabs.TabPane
            tab={L(tabKeys.internalComment)}
            key={tabKeys.internalComment}
          >
            <CommentList
              moduleId={moduleIds.feedback}
              parentId={"3a5b17d3-189a-4f93-8ef2-a6982fcc2e70"}
            />
          </Tabs.TabPane>

          <Tabs.TabPane
            tab={L(tabKeys.tabDocuments)}
            key={tabKeys.tabDocuments}
          >
            <Card className="h-100">
              <UploadMultipleDocument
                maxFile={5}
                maxSize={5}
                totalSize={50}
                moduleName={"FILES"} // Name module được cung cấp từ BE
                parentId={detailData.uniqueId}
              />
            </Card>
          </Tabs.TabPane>
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(FeedbackDetailModal)
