import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { isGranted, L } from "@lib/abpUtility"
import CustomerSourceInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { appPermissions } from "@lib/appconst"
import CustomerSourceStore from "@stores/master-data/customerSourceStore"

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  customerSourceStore: CustomerSourceStore
}

const CustomerSourceDetailModal = inject(Stores.CustomerSourceStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.customerSourceStore.newCustomerSource()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.customerSourceStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.customerSourceStore.detailData,
        })
      }
    }

    const handleSave = async (id?) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = { ...res, id: id }
      }

      await props.customerSourceStore.createOrUpdate(res)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.customerSourceStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        ...props.customerSourceStore.detailData,
      })
      if (!id) {
        handleClose()
      }
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props
    const { isLoading, detailData } = props.customerSourceStore

    return (
      <CustomDrawer
        title={L(detailData?.fullName ?? L("DETAIL_HEADER_SOURCE"))}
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
          appPermissions.masterData.customerSource.createUpdate
        )}
        isLoading={isLoading}
      >
        <div className="p-1">
          <CustomerSourceInfo
            id={props.id}
            onClose={handleClose}
            visible={visible}
            isEdit={isEdit}
            formRef={formRef}
            detailData={props.customerSourceStore.detailData}
          />
        </div>
      </CustomDrawer>
    )
  })
)

export default withRouter(CustomerSourceDetailModal)
