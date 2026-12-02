import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { Card, Tabs } from "antd"
import { L } from "@lib/abpUtility"
import SaleEventInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import TabCreate from "./tabCreate"
import PinkBookStore from "@stores/pinkBook/pinkBookStore"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
const tabKeys = {
  createBatch: "PINKBOOK_TAB_CREATE_BATCH",
  info: "PINKBOOK_TAB_PINKBOOK_INFO",
  tabDocuments: "PINKBOOK_TAB_DOCUMENT",
  tabAuditLog: "PINKBOOK_TAB_AUDIT_LOG",
}

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  pinkBookStore: PinkBookStore
}

const PinkbookPatchDetailModal = inject(Stores.PinkBookStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.info)
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
        if (props.id) {
          setTabActiveKey(tabKeys.info)
        } else {
          setTabActiveKey(tabKeys.createBatch)
        }
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.pinkBookStore.newDetailBatch()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.pinkBookStore.getBatch(id)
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

      await props.pinkBookStore.createOrUpdateBatch(res)
      await props.onOk()
      setIsEdit(false)
      if (!id) {
        handleClose()
      }
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoadingBatch, detailDataBatch } = props.pinkBookStore

    return (
      <CustomDrawer
        title={L(detailDataBatch?.name ?? L("DETAIL_HEADER_PINKBOOK"))}
        visible={visible}
        onClose={handleClose}
        onEdit={props.id ? () => setIsEdit(true) : false}
        onSave={() => handleSave(props.id)}
        isEdit={isEdit}
        isLoading={isLoadingBatch}
      >
        <Tabs
          activeKey={tabActiveKey}
          onTabClick={changeTab}
          className={" h-100"}
        >
          {!props.id && (
            <Tabs.TabPane
              tab={L(tabKeys.createBatch)}
              key={tabKeys.createBatch}
            >
              <TabCreate
                visible={visible}
                formRef={formRef}
                onClose={handleClose}
              />
            </Tabs.TabPane>
          )}

          {props.id && (
            <>
              <Tabs.TabPane tab={L(tabKeys.info)} key={tabKeys.info}>
                <SaleEventInfo
                  id={props.id}
                  visible={visible}
                  isEdit={isEdit}
                  formRef={formRef}
                  detailData={detailDataBatch}
                />
              </Tabs.TabPane>
              <Tabs.TabPane
                tab={L(tabKeys.tabDocuments)}
                key={tabKeys.tabDocuments}
              >
                <Card>
                  <UploadMultipleDocument
                    maxFile={5}
                    maxSize={5}
                    totalSize={50}
                    moduleName={"FILES"} // Name module được cung cấp từ BE
                    parentId={detailDataBatch?.uniqueId}
                  />
                </Card>
              </Tabs.TabPane>
            </>
          )}
        </Tabs>
      </CustomDrawer>
    )
  })
)

export default withRouter(PinkbookPatchDetailModal)
