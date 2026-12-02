import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { Button, Tabs } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import TabCustomerInfo from "@scenes/customerManagement/customer/components/tabInfo"
import ApprovalStore from "@stores/approval/approvalStore"
import CustomerStore from "@stores/customer/customerStore"
import { getOptionsFromEnum, RequestStatusEnum } from "@lib/enum"
import ApprovalFlow from "@components/ApprovalFlow"
import { StatusTag } from "@lib/helper"
const tabKeys = {
  info: "CUSTOMER_REQUEST_TAB_INFO",
  approvalHistory: "CUSTOMER_REQUEST_TAB_APPROVAL_HISTORY",
}
const reqestStatusEnum = getOptionsFromEnum(RequestStatusEnum, "REQUEST_STATUS")

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  approvalStore: ApprovalStore
  customerStore: CustomerStore
}

const CustomerDetailModal = inject(
  Stores.ApprovalStore,
  Stores.CustomerStore
)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.info)
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        setIsEdit(true)
      } else {
        await props.approvalStore.getCustomerUpdateRequest(id)
        formRef.current?.setFieldsValue(
          props.approvalStore.detailUpdateRequestData?.updateData
        )
      }
    }

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    const handleSave = async (isSendRequest?) => {
      const formValues = await formRef.current?.validateFields()
      let res = {
        ...formValues,
        id: props.approvalStore.detailUpdateRequestData?.updateData?.id,
        requestId:
          props.approvalStore.detailUpdateRequestData?.requestDetail?.requestId,

        willSendRequest: isSendRequest ? true : false,
      }

      await props.customerStore.createOrUpdate(res)
      await props.onOk()
      setIsEdit(false)

      getDetail(props.id)
    }
    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
      changeTab(tabKeys.info)
    }

    const { visible } = props
    const { isLoading, detailUpdateRequestData } = props.approvalStore
    const thisStatus = reqestStatusEnum.find(
      (item) =>
        item.value ===
        props.approvalStore.detailUpdateRequestData?.requestDetail
          ?.requestStatus
    )
    return (
      <CustomDrawer
        title={
          <div className="flex gap-2">
            <span>{detailUpdateRequestData?.updateData?.fullName} </span>{" "}
            <StatusTag value={thisStatus?.label} />
          </div>
        }
        visible={visible}
        onClose={handleClose}
        onEdit={
          props.approvalStore.detailUpdateRequestData?.requestDetail
            ?.requestStatus === RequestStatusEnum.DRAF
            ? () => {
                setIsEdit(true)
              }
            : undefined
        }
        extraAction={
          <>
            {props.approvalStore.detailUpdateRequestData?.requestDetail
              ?.requestStatus === RequestStatusEnum.DRAF && (
              <>
                <Button onClick={() => handleSave(true)} type="primary">
                  {L("CUSTOMER_REQUEST_SEND_REQUEST")}
                </Button>
              </>
            )}
            <ApprovalFlow
              requestDetail={
                props.approvalStore.detailUpdateRequestData?.requestDetail
              }
              notShowApprovalBtn={true}
              notShowRequestBtn={true}
              onConfirmRequest={(isCloseModal) => {
                props.onOk()
                if (isCloseModal) {
                  handleClose()
                } else {
                  getDetail(props.id)
                }
              }}
            />
          </>
        }
        onSave={handleSave}
        isEdit={isEdit}
        isLoading={isLoading}
      >
        <Tabs
          activeKey={tabActiveKey}
          onTabClick={changeTab}
          className={" h-100"}
        >
          <Tabs.TabPane tab={L(tabKeys.info)} key={tabKeys.info}>
            <TabCustomerInfo
              visible={visible}
              isEdit={isEdit}
              formRef={formRef}
              detailData={
                props.approvalStore.detailUpdateRequestData?.updateData
              }
            />
          </Tabs.TabPane>

          {props.id && (
            <>
              <Tabs.TabPane
                tab={L(tabKeys.approvalHistory)}
                key={tabKeys.approvalHistory}
              ></Tabs.TabPane>
            </>
          )}
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(CustomerDetailModal)
