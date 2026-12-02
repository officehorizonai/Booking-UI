import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { Card, Form, Tabs } from "antd"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import AppConsts from "@lib/appconst"
import ContractEventFlowInfo from "./tabInfo"
import ApprovalStore from "@stores/approval/approvalStore"
const { formHorizontalLayout24 } = AppConsts
const tabKeys = {
  info: "CONTRACT_EVENT_FLOW_TAB_INFO",
  auditLog: "CONTRACT_EVENT_FLOW_AUDITLOG",
}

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

    const getDetail = async (id: number) => {
      await props.approvalStore.getConfig(id)

      formRef.current.setFieldsValue(props.approvalStore.detailData)
    }

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    const handleSave = async () => {
      await formRef.current?.validateFields().then(async (values: any) => {
        // lấy mảng id flow ban đầu
        const oldFlowIds = props.approvalStore.detailData?.data?.map(
          (item) => item.flowId
        )
        //mảng flow id mới
        const newFlowIds = values?.data?.map((item) => item.flowId)
        // mảng flow id bị xóa
        const deletedItems = oldFlowIds?.filter(
          (item) => !newFlowIds.includes(item)
        )

        await props.approvalStore.createOrUpdatePosition(
          values.data,
          deletedItems
        )
        await props.onCancel()
        await props.onOk()
      })
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
      changeTab(tabKeys.info)
    }

    const { visible } = props

    return (
      <CustomDrawer
        title={L("DETAIL_HEADER_CONTRACT_EVENT_FLOW")}
        visible={visible}
        onClose={handleClose}
        onSave={handleSave}
        isEdit={true}
        x
        isLoading={props.approvalStore.isLoading}
      >
        <Tabs
          activeKey={tabActiveKey}
          onTabClick={changeTab}
          className={" h-100"}
        >
          <Tabs.TabPane tab={L(tabKeys.info)} key={tabKeys.info}>
            <Card className="h-100">
              <Form
                ref={formRef}
                layout="horizontal"
                className="h-100"
                {...formHorizontalLayout24}
              >
                <ContractEventFlowInfo
                  data={props.approvalStore.detailData?.data}
                  formRef={formRef}
                  id={props.id}
                />
              </Form>
            </Card>
          </Tabs.TabPane>

          {props.id && (
            <>
              <Tabs.TabPane
                tab={L(tabKeys.auditLog)}
                key={tabKeys.auditLog}
              ></Tabs.TabPane>
            </>
          )}
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(CustomerDetailModal)
