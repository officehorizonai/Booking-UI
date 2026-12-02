import CustomDrawer from "@components/Drawer/CustomDrawer"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import FloorStaffStore from "@stores/floorStaff/floorStaffStore"
import Stores from "@stores/storeIdentifier"
import { Tabs } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useRef, useState } from "react"
import TabInfo from "./tabInfo"
import TabOpportunity from "./tabOpportunity"
import TabCustomer from "./tabCustomer"
import TabBussiness from "./tabBussiness"

const tabKeys = {
  info: "TAB_PROJECT_INFO",
  opportunity: "TAB_PROJECT_OPPORTUNITY",
  customer: "TAB_ALLOCATED_CUSTOMER",
  bussiness: "TAB_BUSSINESS_TARGET",
}

type Props = {
  id: any
  visible: boolean
  onCancel: () => void
  onOk: () => void
  floorStaffStore: FloorStaffStore
}

const StaffDetailDrawer = inject(Stores.FloorStaffStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.info)
    const [isEdit, setIsEdit] = useState(false)
    const [files, setFiles] = useState<Array<any>>([])

    useEffect(() => {
      if (props.visible) {
        setIsEdit(props.id ? false : true)
        getDetail(props.id)
        getListFloor()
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

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.floorStaffStore.init()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.floorStaffStore.get(id)
        formRef.current?.setFieldsValue({
          ...props.floorStaffStore.detailData,
        })
      }
    }

    const getListFloor = async () => {
      await props.floorStaffStore.getListFloor()
    }

    const changeFile = (fileList) => {
      setFiles(fileList)
    }

    const handleSave = async (id?: number) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = { ...props.floorStaffStore.detailData, ...res, id: id }
      }
      await props.floorStaffStore.createOrUpdate(res, files)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.floorStaffStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        ...props.floorStaffStore.detailData,
      })
      handleClose()
    }

    return (
      <CustomDrawer
        title={L(props.id ? "DETAIL_STAFF" : "CREATE_STAFF")}
        visible={props.visible}
        onCreate={props.id ? false : () => handleSave()}
        onClose={handleClose}
        onEdit={props.id ? () => setIsEdit(true) : false}
        onSave={() => handleSave(props.id)}
        isEdit={isEdit}
        isLoading={props.floorStaffStore.isLoading}
      >
        <Tabs activeKey={tabActiveKey} onTabClick={changeTab} className="h-100">
          <Tabs.TabPane tab={L(tabKeys.info)} key={tabKeys.info}>
            <TabInfo
              id={props.id}
              onClose={handleClose}
              visible={props.visible}
              isEdit={isEdit}
              formRef={formRef}
              detailData={props.floorStaffStore.detailData}
              onChangeFile={changeFile}
              key={tabKeys.customer}
            />
          </Tabs.TabPane>
          {props.id && (
            <>
              <Tabs.TabPane
                tab={L(tabKeys.opportunity)}
                key={tabKeys.opportunity}
              >
                <TabOpportunity
                  id={props.id}
                  tabActiveKey={tabKeys.opportunity}
                />
              </Tabs.TabPane>
              <Tabs.TabPane tab={L(tabKeys.customer)} key={tabKeys.customer}>
                <TabCustomer id={props.id} tabActiveKey={tabKeys.customer} />
              </Tabs.TabPane>
              <Tabs.TabPane tab={L(tabKeys.bussiness)} key={tabKeys.bussiness}>
                <TabBussiness id={props.id} tabActiveKey={tabKeys.bussiness} />
              </Tabs.TabPane>
            </>
          )}
        </Tabs>
      </CustomDrawer>
    )
  })
)
export default withRouter(StaffDetailDrawer)
