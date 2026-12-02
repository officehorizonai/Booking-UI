import React, { useState, useEffect, useRef } from "react"
import { inject, observer } from "mobx-react"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { isGranted, L } from "@lib/abpUtility"
import UnitDesignInfo from "./tabInfo"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { appPermissions } from "@lib/appconst"
import UnitDesignStore from "@stores/master-data/unitDesignStore"

type Props = {
  id: any
  visible: boolean
  onCancel: any
  onOk: any
  paramValue: any
  unitDesignStore: UnitDesignStore
}

const UnitDesignDetailModal = inject(Stores.UnitDesignStore)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [isEdit, setIsEdit] = useState(false)
    const [files, setFiles] = useState<Array<any>>([])

    useEffect(() => {
      if (props.visible) {
        getDetail(props.id)
        setIsEdit(props.id ? false : true)
      }
    }, [props.visible])

    const getDetail = async (id?: number) => {
      if (!id) {
        await props.unitDesignStore.newUnitDesign()
        formRef.current?.resetFields()
        setIsEdit(true)
      } else {
        await props.unitDesignStore.get(id)

        formRef.current?.setFieldsValue({
          ...props.unitDesignStore.detailData,
        })
      }
    }

    const handleSave = async (id?) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = { ...res, id: id }
      }

      await props.unitDesignStore.createOrUpdate(res, files)
      await props.onOk()
      setIsEdit(false)
      if (id) {
        await props.unitDesignStore.get(props.id)
      }
      formRef.current?.setFieldsValue({
        ...props.unitDesignStore.detailData,
      })
      if (!id) {
        handleClose()
      }
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const changeFile = (fileList) => {
      setFiles(fileList)
    }
    const { visible } = props
    const { isLoading, detailData } = props.unitDesignStore

    return (
      <CustomDrawer
        title={L(detailData?.fullName ?? L("DETAIL_HEADER_UNIT_DESIGN"))}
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
          appPermissions.masterData.unitDesign.createUpdate
        )}
        isLoading={isLoading}
      >
        <div className="p-1">
          <UnitDesignInfo
            id={props.id}
            onClose={handleClose}
            visible={visible}
            isEdit={isEdit}
            formRef={formRef}
            detailData={props.unitDesignStore.detailData}
            changeFile={changeFile}
          />
        </div>
      </CustomDrawer>
    )
  })
)

export default withRouter(UnitDesignDetailModal)
