import React, { useEffect, useRef, useState } from "react"
import { inject, observer } from "mobx-react"
import { Col, Form, Modal, Row } from "antd"
import { isGranted, L } from "@lib/abpUtility"
import withRouter from "@components/Layout/Router/withRouter"

import Stores from "@stores/storeIdentifier"
import _ from "lodash"
import { validateMessages } from "@lib/validation"
import { LeftCircleOutlined, SaveOutlined } from "@ant-design/icons"
import FormInput from "@components/FormItem/FormInput"
import AppConsts, { appPermissions } from "@lib/appconst"
import rules from "@utils/validation"
import TextArea from "antd/es/input/TextArea"
import FormSelect from "@components/FormItem/FormSelect"
import projectService from "@services/projects/projectService"
import AppDataStore from "@stores/appDataStore"
import FormRangeInput from "@components/FormItem/FormRangeInput"
import agencyMasterService from "@services/agencyMaster/agencyMasterService"
import InquiryStore from "@stores/communication/inquiryStore"
const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts
type Props = {
  customerId: any

  visible: boolean
  onCancel: any
  onOk: any
  appDataStore: AppDataStore
  inquiryStore: InquiryStore
}

const OpportunityCreateModal = inject(
  Stores.InquiryStore,
  Stores.AppDataStore
)(
  observer((props: Props) => {
    const formRef = useRef<any>(null)
    const [listProject, setListProject] = useState<any>([])

    const [listAgencyMaster, setListAgencyMaster] = useState<any>([])
    const [listStaff, setListStaff] = useState<any>([])
    useEffect(() => {
      props.appDataStore.GetListFacing()
    }, [])
    useEffect(() => {
      if (props.visible) {
        getProject("")
        getAgencyMasters("")
      }
    }, [props.visible])

    // staff api
    const getStaff = async (agencyMasterId) => {
      if (agencyMasterId) {
        const res = await agencyMasterService.getAllUserByTradingFloorId({
          maxResultCount: 100,
          skipCount: 0,
          isActive: true,
          agencyMasterId: agencyMasterId,
        })
        const users = [...res.items]?.map((i) => {
          return { id: i.userId, name: i.user?.name }
        })
        setListStaff(users)
      } else {
        setListStaff([])
      }
    }

    // agency master api
    const getAgencyMasters = async (keyword) => {
      const res = await agencyMasterService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        isActive: true,
        keyword: keyword,
      })
      const list = [...res.items]?.map((i) => {
        return { id: i.id, name: i.name }
      })

      setListAgencyMaster(list)
    }
    const handleSearchAgencyMasters = _.debounce((keyword) => {
      getAgencyMasters(keyword)
    }, 200)

    const getProject = async (keyword, first?) => {
      const res = await projectService.getAll({
        pageSize: 10,
        keyword,
        isActive: true,
      })
      const newProjects = res.items.map((i) => {
        return { id: i.id, name: i.projectCode }
      })
      await setListProject(newProjects)
    }
    const findSubStage = async (id?) => {
      await props.appDataStore.getInquirySubStage(id)
    }
    const changeStage = async (id?) => {
      findSubStage(id)
      formRef.current?.resetFields(["statusDetailId"])
    }

    const handleSave = async () => {
      const formValues = await formRef.current?.validateFields()
      let res = formValues

      await props.inquiryStore.createOrUpdate({
        ...res,
        customerId: props.customerId,
      })
      await props.onOk()

      handleClose()
    }

    const handleClose = () => {
      formRef.current?.resetFields()
      props.onCancel()
    }

    const { visible } = props

    const {
      appDataStore: {
        unitTypes,
        unitFacilities,
        facing,
        view,
        inquiryStatus,
        inquirySubStageByStage,
      },
    } = props
    return (
      <Modal
        title={<strong className="text-primary">{L("CREATE_INQUIRY")}</strong>}
        width={"80%"}
        style={{ top: 20 }}
        open={visible}
        onOk={handleSave}
        onCancel={handleClose}
        okText={<SaveOutlined />}
        cancelText={<LeftCircleOutlined />}
        okButtonProps={{
          disabled: isGranted(appPermissions.inquiry.create) ? false : true,
        }}
      >
        <Form
          ref={formRef}
          layout="horizontal"
          validateMessages={validateMessages}
          {...formHorizontalLayout}
        >
          <Row gutter={[8, 0]}>
            <Col sm={{ span: 24 }}>
              <strong className="text-primary">
                {L("INQUIRY_DETAIL_INQUIRY_INFO")}
              </strong>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("INQUIRY_DETAIL_INQUIRY_NAME")}
                name="inquiryName"
                rules={rules.normalText}
              />
            </Col>

            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                label={L("INQUIRY_DETAIL_PROJECT")}
                name={"projectIds"}
                selectProps={{ mode: "multiple" }}
                options={listProject}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                options={inquiryStatus}
                label={L("INQUIRY_DETAIL_STATUS")}
                name="statusId"
                rule={[{ required: true }]}
                onChange={(id) => changeStage(id)}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                options={inquirySubStageByStage}
                label={L("INQUIRY_DETAIL_DETAIL_STATUS")}
                name="statusDetailId"
                rule={[{ required: true }]}
              />
            </Col>

            <Col sm={{ span: 12, offset: 0 }}>
              <FormRangeInput
                label={L("INQUIRY_DETAIL_AREA_FROM_TO")}
                name="fromSize"
                seccondName="toSize"
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormRangeInput
                isCurrency
                label={L("INQUIRY_DETAIL_BUDGET_FROM_TO")}
                name="fromPrice"
                seccondName="toPrice"
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                options={unitTypes}
                label={L("INQUIRY_DETAIL_UNIT_TYPE")}
                selectProps={{ mode: "multiple" }}
                name={["unitTypeIds"]}
              />
            </Col>

            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                options={facing}
                label={L("INQUIRY_DETAIL_FACING")}
                name="facingIds"
                selectProps={{ mode: "multiple" }}
              // rule={rules.req
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                options={view}
                label={L("INQUIRY_DETAIL_VIEW")}
                name="viewIds"
                selectProps={{ mode: "multiple" }}
              // rule={rules.req
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                label={L("UNIT_FACILITIES")}
                selectProps={{ mode: "multiple" }}
                name={"unitFacilityIds"}
                options={unitFacilities}
              />
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("DESCRIPTION")}
                {...formHorizontalLayout24}
                name="description"
              >
                <TextArea rows={3} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={[8, 0]}>
            <Col sm={{ span: 24 }}>
              <strong className="text-primary">
                {L("INQUIRY_DETAIL_AGENCY_STAFF")}
              </strong>
            </Col>
            <Col sm={{ span: 12 }}>
              <FormSelect
                label={L("INQUIRY_DETAIL_AGENCY")}
                name="agencyMasterId"
                rule={rules.required}
                options={listAgencyMaster}
                onSearch={handleSearchAgencyMasters}
                onChange={(value) => {
                  getStaff(value)
                }}
              />
            </Col>
            <Col sm={{ span: 12 }}>
              <FormSelect
                label={L("INQUIRY_DETAIL_STAFF")}
                name="staffId"
                rule={rules.required}
                options={listStaff}
              />
            </Col>
          </Row>
        </Form>
      </Modal>
    )
  })
)

export default withRouter(OpportunityCreateModal)
