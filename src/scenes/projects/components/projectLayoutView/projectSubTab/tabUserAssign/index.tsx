import { DeleteOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import FormSelect from "@components/FormItem/FormSelect"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { isGranted, L } from "@lib/abpUtility"
import AppConsts, { appPermissions } from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import appDataService from "@services/appDataService"
import projectMasterService from "@services/master-data/projectMasterService"
import AppDataStore from "@stores/appDataStore"
import ProjectMasterStore from "@stores/master-data/projectMasterStore"
import Stores from "@stores/storeIdentifier"

import rules from "@utils/validation"
import { Button, Card, Col, Form, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import React, { useState, useTransition } from "react"

const { formVerticalLayout } = AppConsts
type IProps = {
  tabKey: string
  tabSelected: string
  projectId: number
  appDataStore: AppDataStore
  projectMasterStore: ProjectMasterStore
}
const ProjectUserAssign = inject(
  Stores.AppDataStore,
  Stores.ProjectMasterStore
)(
  observer(({ ...props }: IProps) => {
    const [listDataRow, setListDataRow] = useState<any>([])
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([])
    const [listUser, setListUser] = useState<any[]>([])
    React.useEffect(() => {
      if (props.tabKey === props.tabSelected) {
        getListUser()

        setListDataRow(props.projectMasterStore.detailData?.users || [])
      }
    }, [props.tabKey, props.tabSelected])

    const [formRef] = Form.useForm()

    const [isPending, startTransition] = useTransition()

    const getListUser = async () => {
      const res = await appDataService.getListEmployee({ getStaff: true })

      setListUser(res || [])
    }

    const assignUser = async () => {
      formRef.validateFields().then(async (values) => {
        startTransition(async () => {
          const body = { userIds: values?.userIds, projectId: props.projectId }
          await projectMasterService.insertProjectUser(body).then(() => {
            props.projectMasterStore.get(props.projectId).then(() => {
              setListDataRow(props.projectMasterStore.detailData?.users || [])
              formRef.resetFields()
              setSelectedRowKeys([])
            })
          })
        })
      })
    }

    const onSelectChange = (newSelectedRowKeys) => {
      setSelectedRowKeys(newSelectedRowKeys)
    }

    const bulkDelete = async (ids) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            <DeleteOutlined style={{ color: "red" }} />
            {L("PROMOTION_MULTI_ROW_ACTION_BULK_DELETE")}
          </div>
        ),
        content: L("PROMOTION_MULTI_ROW_ACTION_CONFIRM_BULK_DELETE_PROMOTION"),
        onOk: async () => {
          startTransition(async () => {
            const body = { userIds: ids, projectId: props.projectId }
            await projectMasterService.deleteProjectUser(body).then(() => {
              props.projectMasterStore.get(props.projectId).then(() => {
                setListDataRow(props.projectMasterStore.detailData?.users || [])
                formRef.resetFields()
                setSelectedRowKeys([])
              })
            })
          })
        },
      })
    }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: selectedRowKeys,
      columnWidth: 20,
    }

    const columns: any = [
      {
        title: L("PROJECT_ASSIGN_USER_NAME"),
        dataIndex: "name",
        key: "name",
        width: 100,
        render: (name) => name,
      },
      {
        title: L("PROJECT_ASSIGN_USER_PHONE"),
        dataIndex: "phoneNumber",
        key: "phoneNumber",
        width: 100,
        render: (phoneNumber) => phoneNumber,
      },
      {
        title: L("PROJECT_ASSIGN_USER_EMAIL"),
        dataIndex: "emailAddress",
        key: "emailAddress",
        width: 100,
        render: (emailAddress) => emailAddress,
      },
    ]

    return (
      <div className="flex h-100 column gap-4">
        <div className="h-100 flex column">
          <Card>
            <Form
              layout="vertical"
              form={formRef}
              validateMessages={validateMessages}
              {...formVerticalLayout}
            >
              <Row gutter={[8, 8]}>
                <Col sm={{ span: 24 }}>
                  <FormSelect
                    label={L("PROJECT_USER_ASSGIN")}
                    rule={rules.required}
                    selectProps={{ mode: "multiple" }}
                    options={listUser
                      .filter(
                        (itemA) =>
                          !listDataRow.some((itemB) => itemB.id === itemA.id)
                      )
                      .map((item) => ({
                        label: `${item?.name} - ${item?.userName}`,
                        value: item?.id,
                      }))}
                    name={"userIds"}
                  />
                </Col>
                {isGranted(appPermissions.masterData.project_AssignUser) &&
                  selectedRowKeys.length < 1 && (
                    <Col sm={{ span: 24 }} className="flex justify-content-end">
                      <Button
                        loading={isPending}
                        type="primary"
                        onClick={() => assignUser()}
                      >
                        {L("BTN_INSERT_USER")}
                      </Button>
                    </Col>
                  )}
              </Row>

              <Row gutter={[8, 8]} className="mt-2">
                <Col sm={{ span: 24 }}>
                  <DataTable
                    multiActionComponent={
                      rowSelection?.selectedRowKeys?.length > 0 &&
                      isGranted(
                        appPermissions.masterData.project_DeleteUser
                      ) && (
                        <div className="flex gap-1">
                          <Button
                            onClick={() => bulkDelete(selectedRowKeys)}
                            icon={<DeleteOutlined />}
                            title={L("PROMOTION_MULTI_ROW_ACTION_BULK_DELETE")}
                          />
                        </div>
                      )
                    }
                  >
                    <Table
                      size="middle"
                      rowKey={(record) => record?.id}
                      columns={columns}
                      rowSelection={rowSelection}
                      dataSource={listDataRow ?? []}
                      loading={isPending}
                      pagination={false}
                      scroll={{
                        scrollToFirstRowOnChange: true,
                        y: 450,
                      }}
                    />
                  </DataTable>
                </Col>
              </Row>
            </Form>
          </Card>
        </div>
      </div>
    )
  })
)

export default withRouter(ProjectUserAssign)
