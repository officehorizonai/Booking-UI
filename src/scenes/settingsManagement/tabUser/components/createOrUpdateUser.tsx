import * as React from "react"

import { Checkbox, Input, Form, Col, Row, Collapse } from "antd"
import { GetRoles } from "@services/administrator/user/dto/getRolesOuput"
import { L } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import { AppComponentListBase } from "@components/AppComponentBase"
import withRouter from "@components/Layout/Router/withRouter"
import TransferModal from "./transferModal"
import projectService from "@services/projects/projectService"
import _ from "lodash"
import { validateMessages } from "@lib/validation"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import UserStore from "@stores/administrator/userStore"
import rules from "@utils/validation"
import type { CheckboxProps } from "antd"
import AppDataStore from "@stores/appDataStore"

const { Panel } = Collapse
const { formHorizontalLayout } = AppConsts

export interface Props {
  visible: boolean
  onCancel: () => void
  userId: any
  onCreate: () => void
  roles: GetRoles[]
  teams: any
  isLoading: boolean
  appDataStore: AppDataStore
  userStore: UserStore
}
@inject(Stores.UserStore, Stores.AppDataStore)
@observer
class CreateOrUpdateUser extends AppComponentListBase<Props> {
  formRef: any = React.createRef()
  state = {
    confirmDirty: false,
    isEdit: false,
    modalVisible: false,
    listLead: [] as any,
    activeKeyCollapse: [1] as any,
    checkListProject: [] as any,
    selectedRowKeys: [] as any,
  }

  async componentDidUpdate(prevProps) {
    if (prevProps.visible !== this.props.visible) {
      if (this.props.visible === true) {
        if (!this.props.userId) {
          await this.props.userStore.createUser()
          this.formRef.current?.resetFields()
          this.setState({ isEdit: true })
        } else {
          this.setState({ isEdit: false })
          await this.props.userStore.get({ id: this.props.userId })
          await this.props.userStore.getRoles()

          const leads =
            await this.props.userStore.editUser?.userOrganizationUnit?.filter(
              (item) => item.isHead === true
            )

          await this.formRef.current?.setFieldsValue({
            ...this.props.userStore.editUser,
            roleNames: this.props.userStore.editUser.roleNames,

            ProjectIds: this.props.userStore.editUser?.projectUser.map(
              (item) => item.projectId
            ),
          })
          await this.setState({
            selectedRowKeys:
              this.props.userStore.editUser?.userOrganizationUnit.map(
                (item) => item.organizationUnitId
              ),
            listLead: leads.map((item) => {
              if (item.isHead === true) {
                return item.organizationUnitId
              }
            }),
          })
          this.setState({
            checkListProject: this.props.userStore.editUser?.projectIds,
          })
        }
      } else {
        this.setState({ listLead: [] })
      }
    }
  }

  compareToFirstPassword = (rule: any, value: any, callback: any) => {
    const form = this.formRef.current
    if (value && value !== form.getFieldValue("password")) {
      callback(L("CHECK_PASSWORD_NOT_CORRECT"))
    } else {
      callback()
    }
  }

  validateToNextPassword = (rule: any, value: any, callback: any) => {
    const form = this.formRef.current
    if (value && this.state.confirmDirty) {
      form.validateFields(["confirm"], { force: true })
    }
    callback()
  }

  onEdit = async () => {
    this.setState({ isEdit: true })
  }
  toggleModal = () => {
    this.setState({
      modalVisible: !this.state.modalVisible,
    })
  }

  handleTransferSave = () => {
    this.toggleModal()
  }
  getProject = async (keyword) => {
    const res = await projectService.getAll({
      maxResultCount: 10,
      skipCount: 0,
      keyword,
      isActive: true,
    })
    const newProjects = res.items.map((i) => {
      return { id: i.id, name: i.projectCode }
    })
    this.setState({ listProject: newProjects })
  }
  onCancel = () => {
    this.formRef.current.resetFields()
    this.setState({ selectedRowKeys: [], listLead: [] })
    this.props.onCancel()
  }
  onSave = async () => {
    const res = await this.state.selectedRowKeys.map((item) => {
      const checkIsHead = this.state.listLead.find((lead) => lead === item)
      if (checkIsHead) {
        return { organizationUnitId: item, isHead: true }
      } else {
        return { organizationUnitId: item, isHead: false }
      }
    })
    await this.setState({
      objCreate: [...res],
    })

    const form = this.formRef.current
    form.validateFields().then(async (values: any) => {
      if (!this.props.userId) {
        await this.props.userStore.create({
          ...values,
          userToOrganizationUnit: res,
          projectIds: this.state.checkListProject,
        })
      } else {
        await this.props.userStore.update({
          ...values,
          id: this.props.userId,
          userToOrganizationUnit: res,
          projectIds: this.state.checkListProject,
        })
      }
      this.setState({ isEdit: false })
      await this.props.onCreate()
      this.props.onCancel()
    })
  }
  onSelectChange = async (newSelectedRowKeys) => {
    await this.setState({ selectedRowKeys: newSelectedRowKeys })
  }
  onCollapChange = (value) => {
    this.setState({ activeKeyCollapse: value })
  }

  onChangeProject = (list: string[]) => {
    this.setState({
      checkListProject: list,
    })
  }

  onCheckAllChangeProject: CheckboxProps["onChange"] = (e) => {
    this.setState({
      checkListProject: e.target.checked
        ? this.props.appDataStore.projects.map((item) => item?.id)
        : [],
    })
  }

  render() {
    const { roles } = this.props
    const { visible } = this.props
    const { activeKeyCollapse, isEdit } = this.state

    const options = roles.map((x: GetRoles) => {
      return { label: x.name, value: x.normalizedName }
    })

    const checkAllproject =
      this.props.appDataStore.projects.length ===
      this.state.checkListProject.length

    const indeterminateProject =
      this.state.checkListProject.length > 0 &&
      this.state.checkListProject.length <
        this.props.appDataStore.projects.length

    return (
      <CustomDrawer
        visible={visible}
        onClose={this.onCancel}
        onCreate={!this.props.userId ? () => this.onSave() : undefined}
        onEdit={!this.props.userId ? undefined : this.onEdit}
        onSave={() => this.onSave()}
        title={this.props.userStore.editUser?.name ?? "NEW"}
        isEdit={this.state.isEdit}
        isLoading={this.props.isLoading}
      >
        <Form
          ref={this.formRef}
          style={{ padding: 16 }}
          validateMessages={validateMessages}
          layout="horizontal"
          size="middle"
          autoComplete="off"
          {...formHorizontalLayout}
        >
          <Collapse
            bordered
            onChange={this.onCollapChange}
            activeKey={activeKeyCollapse}
          >
            <Panel
              forceRender
              className="collapse-panel-cusstom"
              header={<strong>{L("User info")}</strong>}
              key={1}
            >
              <Row gutter={[8, 0]}>
                <Col sm={{ span: 12, offset: 0 }}>
                  <Form.Item
                    label={L("STAFF_FULL_NAME")}
                    name="displayName"
                    rules={[...rules.displayName, ...rules.required]}
                  >
                    <Input disabled={!isEdit} />
                  </Form.Item>
                </Col>
                <Col sm={{ span: 12, offset: 0 }}>
                  <Form.Item
                    label={L("STAFF_USER_NAME")}
                    name="userName"
                    rules={[
                      {
                        required: true,
                      },
                      {
                        pattern: /^[a-z0-9]+$/,
                        message: L("RULE_USER_NAME"),
                      },
                    ]}
                  >
                    <Input disabled={!isEdit} />
                  </Form.Item>
                </Col>
                <Col sm={{ span: 12, offset: 0 }}>
                  <Form.Item
                    label={L("EMAIL")}
                    name="emailAddress"
                    rules={[...rules.emailAddress, ...rules.required]}
                  >
                    <Input disabled={!isEdit} />
                  </Form.Item>
                </Col>
                <Col sm={{ span: 12, offset: 0 }}>
                  <Form.Item
                    label={L("PHONE_NUMBER")}
                    name="phoneNumber"
                    rules={[...rules.phoneNumber, ...rules.required]}
                  >
                    <Input disabled={!isEdit} />
                  </Form.Item>
                </Col>
                {this.props.userId === 0 ? (
                  <Col sm={{ span: 12, offset: 0 }}>
                    <Form.Item
                      label={L("Password")}
                      name="password"
                      rules={[
                        { required: true },
                        {
                          pattern:
                            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>/?]).{8,}$/,
                          message: L("NOTE_REQUIRED_PASSWORD"),
                        },
                      ]}
                    >
                      <Input.Password
                        disabled={!isEdit}
                        autoComplete="new-password"
                      />
                    </Form.Item>
                  </Col>
                ) : null}
                {this.props.userId === 0 ? (
                  <Col sm={{ span: 12, offset: 0 }}>
                    <Form.Item
                      label={L("ConfirmPassword")}
                      name="confirm"
                      rules={[
                        {
                          required: true,
                          message: L("ConfirmPassword"),
                        },
                        {
                          validator: this.compareToFirstPassword,
                        },
                      ]}
                    >
                      <Input.Password
                        disabled={!isEdit}
                        autoComplete="new-password"
                      />
                    </Form.Item>
                  </Col>
                ) : null}
              </Row>
            </Panel>
            <Panel
              forceRender
              className="collapse-panel-cusstom"
              header={<strong>{L("User roles")}</strong>}
              key={2}
            >
              <Row gutter={[16, 0]}>
                <Col sm={{ span: 12, offset: 0 }}>
                  <Form.Item label={L("ROLE")} name="roleNames">
                    <Checkbox.Group>
                      <Row>
                        {(options || []).map((item, index) => (
                          <Col span={12} key={index}>
                            <Checkbox disabled={!isEdit} value={item.value}>
                              {item.label}
                            </Checkbox>
                          </Col>
                        ))}
                      </Row>
                    </Checkbox.Group>
                  </Form.Item>
                </Col>
              </Row>
            </Panel>
            {this.props.userStore.editUser?.userOrganizationUnit[0]
              ?.organizationUnitName === "Staff" && (
              <Panel
                forceRender
                className="collapse-panel-cusstom"
                header={<strong>{L("PROJECT_ASSIGN")}</strong>}
                key={3}
              >
                <Row gutter={[0, 12]}>
                  <Col span={12} style={{ fontWeight: 600 }}>
                    {L("CHECK_ALL")}
                  </Col>
                  <Col span={12} className="mb-2">
                    <Checkbox
                      disabled={!isEdit}
                      indeterminate={indeterminateProject}
                      onChange={this.onCheckAllChangeProject}
                      checked={checkAllproject}
                    />
                  </Col>
                  <Col sm={{ span: 24, offset: 0 }}>
                    <Checkbox.Group
                      className="w-100"
                      value={this.state.checkListProject}
                      onChange={this.onChangeProject}
                    >
                      <Row gutter={[0, 12]}>
                        {this.props.appDataStore.projects.map((item) => (
                          <React.Fragment key={item?.id}>
                            <Col span={12} className="border-b">
                              {item?.projectName}
                            </Col>
                            <Col span={12} className="border-b">
                              <Checkbox value={item?.id} disabled={!isEdit} />
                            </Col>
                          </React.Fragment>
                        ))}
                      </Row>
                    </Checkbox.Group>
                  </Col>
                </Row>
              </Panel>
            )}
          </Collapse>
        </Form>

        <style>{`
        .disabled-row{
          background-color: #dddddd4b;
          pointer-events: none;
        }
        .ant-col label{
          width: fit-content !important;
        }
        `}</style>
        <TransferModal
          visible={this.state.modalVisible}
          onClose={() =>
            this.setState({
              modalVisible: false,
            })
          }
          onOk={() => this.handleTransferSave()}
        />
      </CustomDrawer>
    )
  }
}

export default withRouter(CreateOrUpdateUser)
