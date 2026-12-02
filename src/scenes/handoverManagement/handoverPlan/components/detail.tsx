import React, { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { timeFormat } from "@lib/appconst"
import HandoverStore from "@stores/handover/handoverStore"
import { Form, Tabs } from "antd"
import dayjs from "dayjs"
import TabInfo from "./tabInfo"
import NotificationProcess from "./tabNotyProcess"
import TabReservation from "./tabReservation"

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  handoverStore: HandoverStore
}

const tabKeys = {
  info: "HANDOVER_PLAN_TAB_INFO",
  reservation: "HANDOVER_PLAN_TAB_HANDOVER_RESERVATION",
  notyProcess: "HANDOVER_PLAN_TAB_NOTY_PROCESS",
}
const HandoverPlanDetailModal = inject(Stores.HandoverStore)(
  observer((props: Props) => {
    const [formRef] = Form.useForm()
    const [isEdit, setIsEdit] = useState(false)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.info)

    const [timeSlots, setTimeSlots] = React.useState<any>([])

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      }
    }, [props.visible])
    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }
    const getDetail = async (id?: number) => {
      if (!id) {
        formRef.resetFields()
        props.handoverStore.initHandoverDetail()
        setIsEdit(true)
      } else {
        const detail = await props.handoverStore.getPlanHandoverDetail(id)

        formRef.setFieldsValue({
          ...detail,
        })
      }
    }

    const onTimeSlotsChange = (val) => {
      setTimeSlots(val)
    }
    const handleSave = async (id?) => {
      const values = await formRef.validateFields()

      const timeSlotFormatted = timeSlots.map((item) => ({
        ...item,
        startTime: dayjs(item.startTime, "HH:mm").format(timeFormat),
        endTime: dayjs(item.endTime, "HH:mm").format(timeFormat),
      }))
      if (props.id) {
        await props.handoverStore.updatePlanHandover({
          ...values,
          timeSlots: timeSlotFormatted,
        })
      } else {
        await props.handoverStore.createPlanHandover({
          ...values,
          timeSlots: timeSlotFormatted,
        })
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
          planHandoverDetail?.fullName ?? L("DETAIL_HEADER_HANDOVER_PLAN")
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
            <TabInfo
              formRef={formRef}
              isEdit={isEdit}
              id={props.id}
              timeSlotsChange={onTimeSlotsChange}
            />
          </Tabs.TabPane>
          {props.id && (
            <>
              <Tabs.TabPane
                tab={L(tabKeys.reservation)}
                key={tabKeys.reservation}
              >
                <TabReservation />
              </Tabs.TabPane>
              <Tabs.TabPane
                tab={L(tabKeys.notyProcess)}
                key={tabKeys.notyProcess}
              >
                <NotificationProcess />
              </Tabs.TabPane>
            </>
          )}
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(HandoverPlanDetailModal)
