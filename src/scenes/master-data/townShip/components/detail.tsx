import React, { useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import { L } from "@lib/abpUtility"
import TownShipInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import TownShipStore from "@stores/master-data/townShipStore"
import { Modal } from "antd"

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  townShipStore: TownShipStore
}

const TownShipDetailModal = inject(Stores.TownShipStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.townShipStore.newTownShip()
        formRef.current?.resetFields()
      } else {
        await props.townShipStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.townShipStore.detailData,
        })
      }
    }

    const handleSave = async (id?) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = { ...res, id: id }
      }

      await props.townShipStore.createOrUpdate(res)
      await props.onOk()

      handleClose()
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading, detailData } = props.townShipStore

    return (
      <Modal
        title={L(detailData?.name ?? L("DETAIL_HEADER_TOWNSHIP"))}
        width={"60%"}
        open={visible}
        okText={L("BTN_SAVE")}
        cancelText={L("BTN_CANCEL")}
        onCancel={handleClose}
        onOk={() => handleSave(props.id)}
        confirmLoading={isLoading}
      >
        <div className="p-1">
          <TownShipInfo
            id={props.id}
            onClose={handleClose}
            visible={visible}
            isEdit={true}
            formRef={formRef}
            detailData={props.townShipStore.detailData}
          />
        </div>
      </Modal>
    )
  })
)

export default withRouter(TownShipDetailModal)
