import CustomDrawer from "@components/Drawer/CustomDrawer"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import TradingFloorStore from "@stores/floorStaff/tradingFloorStore"
import Stores from "@stores/storeIdentifier"
import { Tabs } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useRef, useState } from "react"
import TabInfo from "./tabInfo"
import TabCart from "./tabCart"
import TabStaff from "./tabStaff"

interface Props {
  id: any
  visible: boolean
  onCancel: () => void
  onOk: () => void
  tradingFloorStore: TradingFloorStore
}

const tabKeys = {
  info: "TAB_PROJECT_INFO",
  cart: "TAB_CART",
  staff: "TAB_STAFF",
}

const TradingFloorDetailDrawer = inject(Stores.TradingFloorStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.info)
    const [isEdit, setIsEdit] = useState(false)
    const [files, setFiles] = useState<Array<any>>([])

    useEffect(() => {
      if (props.visible) {
        setIsEdit(props.id ? false : true)
        getDetail(props.id)
        setFiles([])
      }
    }, [props.visible])

    const changeTab = (tabKey: string) => {
      setTabActiveKey(tabKey)
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
      changeTab(tabKeys.info)
    }

    const changeFile = (fileList) => {
      setFiles(fileList)
    }

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.tradingFloorStore.init()
        formRef.current?.resetFields()
        formRef.current?.setFieldsValue({
          isActive: true,
        })
        setIsEdit(true)
      } else {
        await props.tradingFloorStore.get(id)
        formRef.current?.setFieldsValue({
          ...props.tradingFloorStore.detailData,
        })
      }
    }

    const handleSave = async (id?: number) => {
      const formValues = await formRef.current?.validateFields()
      if (id) {
        await props.tradingFloorStore.createOrUpdate({
          ...props.tradingFloorStore.detailData,
          ...formValues,
          ...formValues.location,
        })
      } else {
        await props.tradingFloorStore.createOrUpdate(
          {
            ...formValues,
            ...formValues.location,
          },
          files
        )
      }
      setIsEdit(false)
      await props.onOk()
      if (id) {
        await props.tradingFloorStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        ...props.tradingFloorStore.detailData,
      })
      handleClose()
    }

    return (
      <CustomDrawer
        title={props?.id ? L("TRADINGFLOOR_DETAIL") : L("TRADINGFLOOR_CREATE")}
        visible={props.visible}
        onCreate={props.id ? false : () => handleSave()}
        onEdit={props.id ? () => setIsEdit(true) : false}
        onClose={handleClose}
        onSave={() => handleSave(props.id)}
        isEdit={isEdit}
        isLoading={props.tradingFloorStore.isLoading}
      >
        <Tabs activeKey={tabActiveKey} onTabClick={changeTab} className="h-100">
          <Tabs.TabPane tab={L(tabKeys.info)} key={tabKeys.info}>
            <TabInfo
              id={props.id}
              onClose={handleClose}
              onChangeFile={changeFile}
              isEdit={isEdit}
              formRef={formRef}
              detailData={props.tradingFloorStore.detailData}
            />
          </Tabs.TabPane>
          {props.id && (
            <>
              <Tabs.TabPane tab={L(tabKeys.cart)} key={tabKeys.cart}>
                <TabCart id={props.id} tabActiveKey={tabActiveKey} />
              </Tabs.TabPane>
              <Tabs.TabPane tab={L(tabKeys.staff)} key={tabKeys.staff}>
                <TabStaff id={props.id} tabActiveKey={tabActiveKey} />
              </Tabs.TabPane>
            </>
          )}
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(TradingFloorDetailDrawer)
