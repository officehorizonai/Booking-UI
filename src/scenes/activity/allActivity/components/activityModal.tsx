import React, { useEffect, useRef } from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import ActivityStore from "@stores/activity/activityStore"
import { CustomerActivityTypeEnum } from "@lib/enum"
import { Form, Modal, Spin } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import ActivityMailForm from "./form/activityMailForm"
import ActivityPhoneForm from "./form/activityPhoneForm"
import ActivitySiteVisitForm from "./form/activitySiteVisitForm"
import AppConsts from "@lib/appconst"
import ActivityProposalForm from "./form/activityProposalForm"
const { formHorizontalLayout24 } = AppConsts

interface Props {
  visible: boolean
  activityStore: ActivityStore
  onClose: () => void
  onOk: () => void
  id: any
}

const ActivityModal: React.FC<Props> = inject(Stores.ActivityStore)(
  observer(({ visible, activityStore, onClose, onOk, id }) => {
    const form = useRef<any>(null)

    useEffect(() => {
      if (visible) {
        if (id) {
          initData()
        } else {
          form.current?.resetFields()
        }
      }
    }, [visible])
    const initData = async () => {
      await activityStore.get(id)
      form.current?.setFieldsValue({
        ...activityStore.editActivity,
      })
    }
    const handleOk = async () => {
      let params = await form.current?.validateFields()
      params = {
        ...activityStore.editActivity,
        ...params,
      }

      await activityStore.createOrUpdate(params)
      onOk && (await onOk())
      onClose()
    }
    let title = ""
    switch (activityStore.editActivity?.type) {
      case CustomerActivityTypeEnum.EMAIL:
        title = L("ACTIVITY_MAIL_MODAL_TILE")
        break
      case CustomerActivityTypeEnum.CALL:
        title = L("ACTIVITY_PHONE_MODAL_TILE")
        break
      case CustomerActivityTypeEnum.SITEVISIT:
        title = L("ACTIVITY_SITEVISIT_MODAL_TILE")
        break
      case CustomerActivityTypeEnum.PROPOSAL:
        title = L("ACTIVITY_PROPOSAL_MODAL_TILE")
        break
      default:
        title = L("ACTIVITY")
        break
    }

    return (
      <>
        <Modal
          open={visible}
          confirmLoading={activityStore.isLoading}
          destroyOnClose
          title={L(title)}
          cancelText={L("BTN_CANCEL")}
          onCancel={onClose}
          onOk={handleOk}
          width={600}
        >
          <Form
            layout={"horizontal"}
            ref={form}
            validateMessages={validateMessages}
            size="middle"
            {...formHorizontalLayout24}
          >
            {activityStore.editActivity?.type ===
              CustomerActivityTypeEnum.EMAIL && <ActivityMailForm />}
            {activityStore.editActivity?.type ===
              CustomerActivityTypeEnum.CALL && <ActivityPhoneForm />}
            {activityStore.editActivity?.type ===
              CustomerActivityTypeEnum.SITEVISIT && <ActivitySiteVisitForm />}
            {activityStore.editActivity?.type ===
              CustomerActivityTypeEnum.PROPOSAL && <ActivityProposalForm />}
            {!activityStore.editActivity?.type && <Spin spinning={true} />}
          </Form>
        </Modal>
      </>
    )
  })
)

export default withRouter(ActivityModal)
