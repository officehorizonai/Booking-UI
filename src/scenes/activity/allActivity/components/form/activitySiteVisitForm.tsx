import { L } from "@lib/abpUtility"
import { Col, DatePicker, Form, Row } from "antd"
import React, { useEffect, useState } from "react"
import TextArea from "antd/lib/input/TextArea"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import { dateTimeFormat } from "@lib/appconst"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import FormSelect from "@components/FormItem/FormSelect"
import projectService from "@services/projects/projectService"
import unitService from "@services/projects/unitService"
import _ from "lodash"

interface Props {}

const ActivitySiteVisitForm: React.FC<Props> = inject(Stores.ActivityStore)(
  observer(({}) => {
    const [listProject, setListProject] = useState<any>([])
    const [listUnit, setListUnit] = useState<any>([])

    useEffect(() => {
      getProjects()
      getUnits("")
    }, [])

    const getProjects = async () => {
      const list = await projectService.getSimpleProject()
      const listProject = list?.map((i) => {
        return { id: i.id, name: i.projectName }
      })
      setListProject(listProject)
    }
    const getUnits = async (keyword, projectId?) => {
      const res = await unitService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        keyword: keyword,

        projectId: projectId,
        isActive: true,
      })

      setListUnit(res.items)
    }

    const handleSearchUnits = _.debounce((keyword) => {
      getUnits(keyword)
    }, 200)
    return (
      <Row gutter={[16, 8]}>
        <Col sm={{ span: 24 }}>
          <FormSelect
            rule={rules.required}
            label={L("ACTIVITY_SITE_VISIT_PROJECT")}
            name="projectId"
            onChange={(value) => {
              getUnits("", value)
            }}
            options={listProject}
          />
        </Col>
        <Col sm={{ span: 24 }}>
          <FormSelect
            rule={rules.required}
            label={L("ACTIVITY_SITE_VISIT_UNIT")}
            name="unitId"
            onSearch={handleSearchUnits}
            options={listUnit}
          />
        </Col>
        <Col sm={{ span: 24 }}>
          <Form.Item
            rules={rules.required}
            label={L("ACTIVITY_SITE_VISIT_CREATETION_TIME")}
            name="createdAt"
          >
            <DatePicker showTime className="w-100" format={dateTimeFormat} />
          </Form.Item>
        </Col>
        <Col sm={{ span: 24 }}>
          <FormInput
            rules={[...rules.required, ...rules.normalText]}
            label={L("ACTIVITY_VISIT_MAIL_TILE")}
            name="title"
          />
        </Col>
        <Col sm={{ span: 24 }}>
          <Form.Item
            rules={[...rules.required, ...rules.longText]}
            label={L("ACTIVITY_VISIT_MAIL_DESCRIPTION")}
            name="description"
          >
            <TextArea placeholder={L("")}></TextArea>
          </Form.Item>
        </Col>
      </Row>
    )
  })
)

export default withRouter(ActivitySiteVisitForm)
