import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { Tabs } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { appPermissions } from "@lib/appconst"
import TabCompareCustomer from "./tabCompareCustomer"
import ApprovalStore from "@stores/approval/approvalStore"
import ApprovalFlow from "@components/ApprovalFlow"
import { StatusTag } from "@lib/helper"
import { getOptionsFromEnum, RequestStatusEnum } from "@lib/enum"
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
  paramValue: any
  approvalStore: ApprovalStore
}

const CustomerDetailModal = inject(Stores.ApprovalStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.info)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      await props.approvalStore.getCustomerUpdateRequest(id)
      formRef.current?.setFieldsValue(
        props.approvalStore.detailUpdateRequestData
      )
    }

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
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
        extraAction={
          <>
            <ApprovalFlow
              requestDetail={
                props.approvalStore.detailUpdateRequestData?.requestDetail
              }
              notShowCancelBtn={true}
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
        isEdit={false}
        updatePermission={isGranted(appPermissions.contact.update)}
        isLoading={isLoading}
      >
        <Tabs
          activeKey={tabActiveKey}
          onTabClick={changeTab}
          className={" h-100"}
        >
          <Tabs.TabPane tab={L(tabKeys.info)} key={tabKeys.info}>
            <TabCompareCustomer
              visible={visible}
              isEdit={false}
              formRef={formRef}
              detailData={props.approvalStore.detailUpdateRequestData}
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
