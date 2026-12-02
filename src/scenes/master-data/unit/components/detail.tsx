import React, { useState, useEffect } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { isGranted, L } from "@lib/abpUtility"
import UnitInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { appPermissions } from "@lib/appconst"
import UnitMasterStore from "@stores/master-data/unitMasterStore"
import { Form } from "antd"

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  unitMasterStore: UnitMasterStore
}

const UnitDetailModal = inject(Stores.UnitMasterStore)(
  observer((props: Props) => {
    const [formRef] = Form.useForm()
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.unitMasterStore.newMasterUnit()
        formRef?.resetFields()
        setIsEdit(true)
      } else {
        await props.unitMasterStore.get(id)

        formRef?.setFieldsValue({
          ...props.unitMasterStore.detailData,
        })
      }
    }

    const handleSave = async (id?) => {
      const formValues = await formRef?.validateFields()
      let res = formValues
      if (id) {
        res = { ...res, id: id }
      }

      await props.unitMasterStore.createOrUpdate(res)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.unitMasterStore.get(props.id)
      }
      formRef?.setFieldsValue({
        ...props.unitMasterStore.detailData,
      })
      if (!id) {
        handleClose()
      }
    }

    const handleClose = () => {
      formRef?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading, detailData } = props.unitMasterStore

    return (
      <CustomDrawer
        title={L(detailData?.fullName ?? L("DETAIL_HEADER_UNIT"))}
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
        updatePermission={isGranted(
          appPermissions.masterData.unitMasterData.update
        )}
        isLoading={isLoading}
      >
        <div className="p-1">
          <UnitInfo
            id={props.id}
            onClose={handleClose}
            visible={visible}
            isEdit={isEdit}
            formRef={formRef}
            detailData={props.unitMasterStore.detailData}
          />
        </div>
      </CustomDrawer>
    )
  })
)

export default withRouter(UnitDetailModal)
