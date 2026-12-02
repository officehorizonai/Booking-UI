import React, { useEffect, useRef, useState } from "react"
import _ from "lodash"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import UnitMasterStore from "@stores/master-data/unitMasterStore"
import { Button } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import UnitEditForm from "./components/unitEditForm"
import dayjs from "dayjs"
import UnitDetailView from "./components/unitDetailView"
import { appPermissions } from "@lib/appconst"

type IProps = {
  unitId: any
  unitMasterStore: UnitMasterStore
}

const UnitDetail = inject(Stores.UnitMasterStore)(
  observer(({ unitMasterStore, unitId, ...props }: IProps) => {
    const formRef = useRef<any>(null)
    const [files, setFiles] = useState<Array<any>>([])
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      setFiles([])
      setIsEdit(false)
      getDetail(unitId)
    }, [unitId])
    const getDetail = async (id?: number) => {
      if (!id) {
        await unitMasterStore.newMasterUnit()
        formRef.current?.resetFields()
      } else {
        await unitMasterStore.get(id)

        formRef.current?.setFieldsValue({
          ...unitMasterStore.detailData,
        })
      }
    }
    const changeFile = (fileList) => {
      setFiles(fileList)
    }
    const handleSave = async (id?) => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues
      if (id) {
        res = {
          towerId: unitMasterStore.detailData?.towerId,
          ...res,
          id: id,
          publishYear: dayjs(res.publishYear).format("YYYY"),
        }
      }
      await unitMasterStore.createOrUpdate(res, files)
    }
    const { isLoading, detailData } = unitMasterStore
    return (
      <div className="w-100 h-100 flex column">
        <div className=" bg-white p-2 flex space-between">
          <span className="text-size-24 text-semi-bold ">
            {detailData?.unitName}
          </span>
          <div className="flex gap-1">
            {isEdit ? (
              <>
                <Button size="middle" onClick={() => setIsEdit(false)}>
                  {L("BTN_CANCEL")}
                </Button>
                {isGranted(appPermissions.masterData.unitMasterData.update) && (
                  <Button
                    type="primary"
                    loading={isLoading}
                    size="middle"
                    onClick={() => handleSave(unitId)}
                  >
                    {L("BTN_SAVE")}
                  </Button>
                )}
              </>
            ) : (
              <>
                {isGranted(appPermissions.masterData.unitMasterData.update) && (
                  <Button
                    type="primary"
                    loading={isLoading}
                    size="middle"
                    onClick={() => setIsEdit(true)}
                  >
                    {L("BTN_EDIT")}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        <div
          className="w-100 h-100 p-2"
          style={{ display: isEdit ? "block" : "none", overflowY: "auto" }}
        >
          <UnitEditForm
            changeFile={changeFile}
            detailData={detailData}
            formRef={formRef}
          />
        </div>
        <div
          className="w-100 flex-1 p-2 pr-0"
          style={{ display: isEdit ? "none" : "block", minHeight: 250 }}
        >
          <UnitDetailView detailData={detailData} />
        </div>
      </div>
    )
  })
)
export default withRouter(UnitDetail)
