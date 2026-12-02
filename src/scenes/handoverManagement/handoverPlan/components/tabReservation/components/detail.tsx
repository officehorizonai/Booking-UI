import React, { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { moduleIds } from "@lib/appconst"
import HandoverStore from "@stores/handover/handoverStore"
import { Form, Tabs } from "antd"
import { converUTCDateRangePicker } from "@lib/helper"
import TabInfo from "./tabInfo"
import CommentList from "@components/CommentList"

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  handoverStore: HandoverStore
}

const tabKeys = {
  info: "HANDOVER_RESERVATION_TAB_INFO_HANDOVER",
  communication: "HANDOVER_RESERVATION_TAB_COMMUNICATION",
}
const HandoverReservationDetailModal = inject(Stores.HandoverStore)(
  observer((props: Props) => {
    const [formRef] = Form.useForm()
    const [isEdit, setIsEdit] = useState(false)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.info)
    const [files, setFiles] = React.useState<any[]>([])

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
        setFiles([])
      }
    }, [props.visible])
    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }
    const getDetail = async (id?: number) => {
      if (!id) {
        formRef.resetFields()
        setIsEdit(true)
      } else {
        const detail = await props.handoverStore.getReservationHandoverDetail(
          id
        )

        formRef.setFieldsValue({
          ...detail,
        })
      }
    }

    const handleSave = async (id?) => {
      const values = await formRef.validateFields()
      values.handoverTime = converUTCDateRangePicker(values.handoverTime)

      if (props.id) {
        await props.handoverStore.updateHandoverReservation(values, files)
      } else {
        await props.handoverStore.createHandoverReservation(values, files)
      }
      if (!id) {
        handleClose()
      }
    }

    const handleClose = () => {
      formRef.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading, planHandoverDetail } = props.handoverStore

    return (
      <CustomDrawer
        title={L(
          planHandoverDetail?.fullName ??
            L("DETAIL_HEADER_HANDOVER_RESERVATION")
        )}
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
          <Tabs.TabPane tab={L(tabKeys.info)} key={tabKeys.info}>
            <TabInfo formRef={formRef} isEdit={isEdit} />
          </Tabs.TabPane>
          <Tabs.TabPane
            tab={L(tabKeys.communication)}
            key={tabKeys.communication}
          >
            <CommentList
              moduleId={moduleIds.reservation}
              parentId={"3a5b17d3-189a-4f93-8ef2-a6982fcc2e70"}
            />
          </Tabs.TabPane>
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(HandoverReservationDetailModal)
