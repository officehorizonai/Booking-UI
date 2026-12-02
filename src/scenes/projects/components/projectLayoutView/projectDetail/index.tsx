import React, { useEffect, useRef, useState } from "react"
import _ from "lodash"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import ProjectMasterStore from "@stores/master-data/projectMasterStore"
import { Button } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import ProjectEditForm from "./components/projectEditForm"
import ProjectDetailView from "./components/projectDetailView"
import { appPermissions } from "@lib/appconst"

type IProps = {
  projectId: any
  projectMasterStore: ProjectMasterStore
}

const ProjectDetail = inject(Stores.ProjectMasterStore)(
  observer(({ projectMasterStore, projectId, ...props }: IProps) => {
    const formRef = useRef<any>(null)
    const [files, setFiles] = useState<Array<any>>([])
    const [isEdit, setIsEdit] = useState(false)

    useEffect(() => {
      setFiles([])
      setIsEdit(false)
      getDetail(projectId)
    }, [projectId])
    const getDetail = async (id?: number) => {
      if (!id) {
        await projectMasterStore.newMasterProject()
        formRef.current?.resetFields()
      } else {
        await projectMasterStore.get(id)

        formRef.current?.setFieldsValue({
          ...projectMasterStore.detailData,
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
          ...projectMasterStore.detailData,
          ...res,
          id: id,
        }
      }
      await projectMasterStore.createOrUpdate(res, files)
    }
    const { isLoading, detailData } = projectMasterStore
    return (
      <div className="w-100 h-100 flex column">
        <div className=" bg-white p-2 flex space-between">
          <span className="text-size-24 text-semi-bold ">
            {detailData?.projectName}
          </span>
          <div className="flex gap-1">
            {isEdit ? (
              <>
                <Button size="middle" onClick={() => setIsEdit(false)}>
                  {L("BTN_CANCEL")}
                </Button>
                {isGranted(appPermissions.masterData.project.update) && (
                  <Button
                    type="primary"
                    loading={isLoading}
                    size="middle"
                    onClick={() => handleSave(projectId)}
                  >
                    {L("BTN_SAVE")}
                  </Button>
                )}
              </>
            ) : (
              <>
                {isGranted(appPermissions.masterData.project.update) && (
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
          <ProjectEditForm
            changeFile={changeFile}
            detailData={detailData}
            formRef={formRef}
          />
        </div>
        <div
          className="w-100 flex-1 p-2 pr-0"
          style={{ display: isEdit ? "none" : "block", minHeight: 250 }}
        >
          <ProjectDetailView detailData={detailData} />
        </div>
      </div>
    )
  })
)
export default withRouter(ProjectDetail)
