import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { Button, Tabs } from "antd"
import NotiInfo from "./notiInfo"
const tabKeys = {
  info: "NOTIFICATION_INFO_TAB_CONTRACT_INFO",

  auditLog: "NOTIFICATION_INFO_TAB_AUDITLOG",
}

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
}

const NotificationDetailModal = inject(Stores.ContractStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [isEdit, setIsEdit] = useState(false)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.info)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        // await props.contractStore.newDetail()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        // await props.contractStore.get(id)

        formRef.current?.setFieldsValue({
          // ...props.contractStore.detailData,
        })
      }
    }
    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }
    const handleSave = async () => {
      formRef.current?.validateFields().then(async (values: any) => {
        console.log(values)

        props.onCancel()
      })
    }

    const { visible } = props
    const {} = props

    return (
      <>
        <CustomDrawer
          title={L("DETAIL_HEADER_NOTIFICATION_INFO")}
          visible={visible}
          onClose={handleClose}
          onEdit={() => setIsEdit(true)}
          // onSave={props.id ? () => handleSave() : false}
          extraAction={
            isEdit && (
              <>
                <Button
                  onClick={() => handleSave()}
                  size="middle"
                  type="primary"
                >
                  {L("NOTICE_BUTTON_SAVE")}
                </Button>
                <Button
                  onClick={() => handleSave()}
                  size="middle"
                  type="primary"
                >
                  {L("NOTICE_BUTTON_SAVE_AND_SEND_REQUEST")}
                </Button>
              </>
            )
          }
          isEdit={isEdit}
          isLoading={false}
        >
          {props.id ? (
            <>
              <Tabs
                activeKey={tabActiveKey}
                onTabClick={changeTab}
                className={" h-100"}
              >
                <Tabs.TabPane tab={L(tabKeys.info)} key={tabKeys.info}>
                  <NotiInfo disable={!isEdit} formRef={formRef} id={props.id} />
                </Tabs.TabPane>
              </Tabs>
            </>
          ) : (
            <div className="pd-1">
              <NotiInfo disable={!isEdit} formRef={formRef} id={undefined} />
            </div>
          )}
        </CustomDrawer>
      </>
    )
  })
)

export default withRouter(NotificationDetailModal)
