import React, { useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import TowerInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import TowerStore from "@stores/master-data/towerStore"
import { Modal } from "antd"

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  towerStore: TowerStore
}

const TowerDetailModal = inject(Stores.TowerStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.towerStore.newTownShip()
        formRef.current?.resetFields()
      } else {
        await props.towerStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.towerStore.detailData,
        })
      }
    }

    const handleSave = async (id?) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = { ...res, id: id }
      }

      await props.towerStore.createOrUpdate(res)
      await props.onOk()

      handleClose()
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading, detailData } = props.towerStore

    return (
      <Modal
        title={L(detailData?.name ?? L("DETAIL_HEADER_TOWER"))}
        open={visible}
        width={"60%"}
        onCancel={handleClose}
        onOk={() => handleSave(props.id)}
        okText={L("BTN_SAVE")}
        cancelText={L("BTN_CANCEL")}
        confirmLoading={isLoading}
      >
        <div className="p-1">
          <TowerInfo
            id={props.id}
            onClose={handleClose}
            visible={visible}
            isEdit={true}
            formRef={formRef}
            detailData={props.towerStore.detailData}
          />
        </div>
      </Modal>
    )
  })
)

export default withRouter(TowerDetailModal)
