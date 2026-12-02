import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import ProjectMasterStore from "@stores/master-data/projectMasterStore"
import { Modal } from "antd"
import TabInfo from "./tabInfo"
import AppDataStore from "@stores/appDataStore"

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  projectMasterStore: ProjectMasterStore
  appDataStore: AppDataStore
}

const ProjectDetailModal = inject(Stores.AppDataStore, Stores.ProjectMasterStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [files, setFiles] = useState<Array<any>>([])
    useEffect(() => {
      props.appDataStore.GetListProjectFacility()
    }, [])

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setFiles([])
      } else {
        props.projectMasterStore.newMasterProject()
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.projectMasterStore.newMasterProject()
        formRef.current?.resetFields()
      } else {
        await props.projectMasterStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.projectMasterStore.detailData,
        })
      }
    }

    const handleSave = async (id?) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = { ...res, id: id }
      }

      await props.projectMasterStore.createOrUpdate(res, files)
      props.onOk()
      handleClose()
    }

    const changeFile = (fileList) => {
      setFiles(fileList)
    }
    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading, detailData } = props.projectMasterStore

    return (
      <Modal
        title={L(detailData?.projectName ?? L("DETAIL_HEADER_PROJECT"))}
        width={"60%"}
        open={visible}
        okText={L("BTN_SAVE")}
        cancelText={L("BTN_CANCEL")}
        onCancel={handleClose}
        onOk={() => handleSave(props.id)}
        confirmLoading={isLoading}
      >
        <TabInfo
          id={props.id}
          onClose={handleClose}
          isEdit={true}
          formRef={formRef}
          detailData={props.projectMasterStore.detailData}
          changeFile={changeFile}
        />
      </Modal>
    )
  })
)

export default withRouter(ProjectDetailModal)
