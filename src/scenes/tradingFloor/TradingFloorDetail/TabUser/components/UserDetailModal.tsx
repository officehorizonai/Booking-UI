import React, { useEffect, useRef } from "react";
import { Modal, Button, Form, Input, Col, Row, Radio } from "antd";
import withRouter from "@components/Layout/Router/withRouter";
import { inject, observer } from "mobx-react";
import Stores from "@stores/storeIdentifier";
import { L, LNotification } from "@lib/abpUtility";
import { validateMessages } from "@lib/validation";
import AppConsts, { fileTypeGroup, moduleNames } from "@lib/appconst";
import rules from "@utils/validation";
import FormInput from "@components/FormItem/FormInput";
import FormSwitch from "@components/FormItem/FormSwitch";
import { getOptionsFromEnum, TradingFloorUserJobTitleEnum } from "@lib/enum";
import FormSelect from "@components/FormItem/FormSelect";
import UploadCRM from "@components/UploadCRM/UploadOneImageWithUniqueId";
import AgencyMasterStore from "@stores/agencyMaster/agencyMasterStore";

const { Search } = Input;
const confirm = Modal.confirm;

const { formHorizontalLayout } = AppConsts;

interface IProps {
  open: boolean;
  onClose: () => void;
  onRefresh: () => void;
  userPhone: string | undefined;
  agencyMasterId: number;
  agencyMasterStore: AgencyMasterStore;
}

const UserDetailModal = inject(
  Stores.AgencyMasterStore,
  Stores.MasterDataStore
)(
  observer((props: IProps) => {
    const formRef = useRef<any>(null);

    const [blockEdit, setBlockEdit] = React.useState(true);

    useEffect(() => {
      if (props.open) {
        setBlockEdit(true);
        getInfoUser(props.userPhone);
        getListDataMaster();
      }
    }, [props.open]);

    const getListDataMaster = async () => {
      await props.agencyMasterStore.getListAgencyMaster({});
    };

    const getInfoUser = async (userPhone) => {
      if (userPhone) {
        await props.agencyMasterStore.getExistPhone(userPhone);
        setBlockEdit(false);
      } else {
        setBlockEdit(true);
        await props.agencyMasterStore.initUser();
        formRef.current?.resetFields();
      }
      formRef.current?.setFieldsValue({
        agencyMasterId: props.agencyMasterId,
        ...props.agencyMasterStore.userExistsByPhone,
      });
    };

    const checkPhone = async () => {
      const values = await formRef.current?.validateFields(["phoneNumber"]);

      await props.agencyMasterStore.getExistPhone(values.phoneNumber);

      if (props.agencyMasterStore.userExistsByPhone?.id !== undefined) {
        confirm({
          title: LNotification("ALLOW_EDIT_USER_NOTE"),
          content: LNotification("ALLOW_EDIT_USER_NOTE_CONTENT"),
          okText: L("BTN_YES"),
          cancelText: L("BTN_NO"),
          onOk() {
            setBlockEdit(false);
            formRef.current?.setFieldsValue({
              agencyMasterId: props.agencyMasterId,
              ...props.agencyMasterStore.userExistsByPhone,
            });
          },
          onCancel() {
            setBlockEdit(true);
          },
        });
      } else {
        confirm({
          title: LNotification("ALLOW_ADD_NEW_USER_NOTE"),
          content: LNotification("ALLOW_ADD_NEW_USER_NOTE_CONTENT"),
          okText: L("BTN_YES"),
          cancelText: L("BTN_NO"),
          onOk() {
            setBlockEdit(false);
          },
          onCancel() {
            setBlockEdit(true);
          },
        });
      }
    };

    const handleSaveUser = async () => {
      const values = await formRef.current?.validateFields();
      await props.agencyMasterStore.assignUser({
        ...props.agencyMasterStore.userExistsByPhone,
        userId: props.agencyMasterStore.userExistsByPhone?.id,
        roleNames: [],
        userToOrganizationUnit: [],
        projectIds: [],
        ...values,
      });
      props.onClose();
      props.onRefresh();
    };

    return (
      <Modal
        style={{ top: 8, height: "90vh" }}
        width={"70%"}
        title={L("ASSIGN_USER")}
        open={props.open}
        onCancel={props.onClose}
        footer={[
          <Button key="back" onClick={props.onClose}>
            {L("CLOSE_MODAL")}
          </Button>,
          <Button type="primary" onClick={handleSaveUser}>
            {L("ASSSIGN_USER")}
          </Button>,
        ]}
      >
        <Form
          layout="horizontal"
          ref={formRef}
          validateMessages={validateMessages}
          {...formHorizontalLayout}
        >
          <Row gutter={[8, 8]}>
            <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("TRADINGFLOOR_USER_PHONE")}
                name="phoneNumber"
                rules={rules.phoneNumber}
              >
                <Search
                  disabled={
                    props.agencyMasterStore.userExistsByPhone?.id !== 0 &&
                    !blockEdit
                  }
                  placeholder={L("TRADINGFLOOR_USER_PHONE")}
                  onSearch={checkPhone}
                />
              </Form.Item>
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_USER_EMAIL")}
                name="emailAddress"
                rules={rules.emailAddress}
                disabled={blockEdit}
              />
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <FormInput
                disabled={blockEdit}
                label={L("TRADINGFLOOR_USER_NAME")}
                name="displayName"
                rules={rules.displayName}
              />
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("TRADINGFLOOR_USER_PASSWORD")}
                name="password"
              >
                <Input.Password
                  disabled={
                    props.agencyMasterStore.userExistsByPhone?.id !== undefined
                  }
                  placeholder={L("TRADINGFLOOR_USER_PASSWORD")}
                />
              </Form.Item>
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <FormSwitch
                disabled={blockEdit}
                label={L("TRADINGFLOOR_USER_IS_ACTIVE")}
                name="isActive"
              />
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item label={L("TRADINGFLOOR_USER_AVATAR")}>
                <div className="d-flex justify-content-start">
                  <UploadCRM
                    disabled={
                      !props.agencyMasterStore.userExistsByPhone?.uniqueId
                    }
                    moduleName={moduleNames.PROFILE}
                    parentId={
                      props.agencyMasterStore.userExistsByPhone?.uniqueId
                    }
                    maxSize={2}
                    acceptedFileTypes={fileTypeGroup.images}
                  />
                </div>
              </Form.Item>
            </Col>
            <Col sm={{ span: 42, offset: 0 }}>
              <Form.Item
                label={L("TRADINGFLOOR_USER_GENDER")}
                name="gender"
                rules={rules.required}
              >
                <Radio.Group
                  disabled={blockEdit}
                  buttonStyle="solid"
                  style={{ display: "flex" }}
                >
                  <Radio key={0} value={true}>
                    {L("_MEN")}
                  </Radio>
                  <Radio key={1} value={false}>
                    {L("_WOMEN")}
                  </Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("TRADINGFLOOR_USER_GENDER")}
                name="jobTitle"
                rules={rules.required}
              >
                <Radio.Group
                  disabled={blockEdit}
                  buttonStyle="solid"
                  style={{ display: "flex" }}
                >
                  {getOptionsFromEnum(TradingFloorUserJobTitleEnum).map(
                    (item) => {
                      return (
                        <Radio key={item.id} value={item.id}>
                          {item.label}
                        </Radio>
                      );
                    }
                  )}
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <FormSelect
                disabled
                label={L("TRADINGFLOOR_USER_TRADINGFLOOR")}
                name="agencyMasterId"
                rule={rules.required}
                options={props.agencyMasterStore.listAgencyMaster}
              />
            </Col>
          </Row>
        </Form>
      </Modal>
    );
  })
);

export default withRouter(UserDetailModal);
