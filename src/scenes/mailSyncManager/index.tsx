import { EyeOutlined, SendOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import FilterRangePicker from "@components/Filter/FilterRangePicker"
import FilterSearch from "@components/Filter/FilterSearch"
import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import { L, isGranted } from "@lib/abpUtility"
import AppConsts, { appPermissions } from "@lib/appconst"
import { ModuleTemplateEmailEnum, getOptionsFromEnum } from "@lib/enum"
import { renderDateTime, sanitizeHtml } from "@lib/helper"
import { getNotificationTemplateGroupedOptions } from "@lib/optionEnum"
import ManagerSyncStore from "@stores/managerSync/managerSyncStore"
import Stores from "@stores/storeIdentifier"
import { Col, Modal, Row, Table } from "antd"
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
const confirm = Modal.confirm
const { syncStatus } = AppConsts

const modules = getOptionsFromEnum(ModuleTemplateEmailEnum, "MODULE_TEMPLATE_")

interface IProps {
  managerSyncStore: ManagerSyncStore
}

const MailSyncManager = inject(Stores.ManagerSyncStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalViewContent, setModalViewContent] = useState<string>("")
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.managerSyncStore.getAllEmailSentLog({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })

      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }

    const handleReSend = async (id) => {
      confirm({
        title: L("DO_YOU_CONFIRM_SENT_AGAIN_MAIL"),
        okText: L("BTN_YES"),
        cancelText: L("BTN_NO"),
        onOk: async () => {
          await props.managerSyncStore.resendMail({ id }).then(() => {
            getAll()
          })
        },
      })
    }

    const renderFilterComponent = () => (
      <Row gutter={[4, 4]}>
        <Col sm={{ span: 3, offset: 0 }}>
          <FilterSelect
            placeholder={L("FILTER_MODULE")}
            value={filters?.moduleId}
            onChange={(value) => handleFilterChange({ moduleId: value })}
            options={[...modules]}
          />
        </Col>
        <Col sm={{ span: 5, offset: 0 }}>
          <FilterSelect
            placeholder={L("FILTER_METHOD")}
            value={filters?.notificationCode}
            onChange={(value) =>
              handleFilterChange({ notificationCode: value })
            }
            options={getNotificationTemplateGroupedOptions(filters?.moduleId)}
          />
        </Col>
        <Col sm={{ span: 6, offset: 0 }}>
          <FilterRangePicker
            allowClear={true}
            onChange={(value) =>
              handleFilterChange({
                fromDate: value
                  ? dayjs(value[0]).endOf("days").toJSON()
                  : undefined,
                toDate: value
                  ? dayjs(value[1]).endOf("days").toJSON()
                  : undefined,
              })
            }
            value={
              filters?.fromDate && filters?.toDate
                ? [dayjs(filters?.fromDate), dayjs(filters?.toDate)]
                : []
            }
          />
        </Col>
        <Col sm={{ span: 5, offset: 0 }}>
          <FilterSelect
            placeholder={L("FILTER_STATUS_SYNC")}
            onChange={(value) => handleFilterChange({ isSent: value })}
            options={syncStatus}
          />
        </Col>
        <Col sm={{ span: 5, offset: 0 }}>
          <FilterSearch
            placeholder={L("FILTER_MAIL_KEYWORD")}
            onChange={(e) => handleFilterChange({ keyword: e.target?.value })}
          />
        </Col>
      </Row>
    )
    const columns = [
      {
        title: L("MAIL_MANAGER_SYNC_LOG_ID"),
        dataIndex: "id",
        key: "id",
        width: 100,
        ellipsis: false,
        render: (text) => text,
      },

      {
        title: L("MAIL_MANAGER_SYNC_SENT_FROM"),
        dataIndex: "sentFromEmailAddress",
        key: "sentFromEmailAddress",
        width: 250,

        render: (sentFromEmailAddress) => sentFromEmailAddress,
      },

      {
        title: L("MAIL_MANAGER_SYNC_SENT_TO"),
        dataIndex: "sentToEmailAddress",
        key: "sentToEmailAddress",
        width: 250,

        render: (sentToEmailAddress) => sentToEmailAddress,
      },
      {
        title: L("MAIL_MANAGER_SYNC_MODULE"),
        dataIndex: "moduleId",
        key: "moduleId",
        ellipsis: false,
        width: 150,
        render: (moduleId, record) => {
          const thismodule =
            modules.find((item) => item.id === record.moduleId)?.label ||
            L("SYSTEM_DEFAULT_NOTIFICATION")
          return <>{L(thismodule)}</>
        },
      },
      {
        title: L("MAIL_MANAGER_SYNC_FUNCTION"),
        dataIndex: "notificationCode",
        key: "notificationCode",
        ellipsis: false,
        width: 250,
        render: (text, record) =>
          L(`NOTIFICATION_TEMPLATE_${record?.notificationCode}`),
      },

      {
        title: L("MAIL_MANAGER_SYNC_NAME_MAIL"),
        dataIndex: "notificationTemplate",
        key: "notificationTemplate",
        width: 250,
        render: (notificationTemplate) => notificationTemplate?.templateName,
      },
      {
        title: L("MAIL_MANAGER_SYNC_TITLE_MAIL"),
        dataIndex: "subject",
        key: "subject",
        width: 350,
        render: (subject) => subject,
      },
      {
        title: L("MAIL_MANAGER_SYNC_STATUS"),
        dataIndex: "isSent",
        key: "isSent",
        width: 150,
        render: (isSent, item) => (
          <div className="d-flex justify-content-center">
            <p
              style={{
                color: isSent ? "#1E854A" : "#C8660E",
                backgroundColor: isSent ? "#BCF0D2" : "#FBD2B1",
                borderRadius: "8px",
                padding: "4px 8px",
                width: "fit-content",
                fontWeight: 600,
                textAlign: "center",
                fontSize: "12px",
                marginRight: "5px",
              }}
            >
              {L(isSent ? "SENT_SUCCESS" : "SENT_FAILED")}
            </p>
          </div>
        ),
      },
      {
        title: L("MAIL_MANAGER_SYNC_CONTENT_MAIL"),
        dataIndex: "body",
        key: "body",
        width: 150,
        render: (body, record) => (
          <a
            onClick={() => {
              setIsModalOpen(true)
              setModalViewContent(body)
            }}
            className="d-flex align-items-center text-link"
            style={{ color: "#22C55E", fontWeight: 600 }}
          >
            <EyeOutlined style={{ color: "#22C55E" }} className="mr-1" />{" "}
            {L("VIEW_MAIL")}
          </a>
        ),
      },
      {
        title: "",
        dataIndex: "canResend",
        key: "canResend",
        width: 150,
        render: (canResend, record) =>
          canResend &&
            isGranted(appPermissions.viewEmailSentLog.ResendEmail) ? (
            <a
              onClick={
                isGranted(appPermissions.viewEmailSentLog.ResendEmail)
                  ? () => handleReSend(record.id)
                  : undefined
              }
              className="d-flex align-items-center text-link"
            >
              <SendOutlined
                style={{
                  color: "#3B82F6",
                  fontWeight: 600,
                  marginRight: 4,
                }}
                rotate={270}
              />
              <span
                style={{
                  color: "#3B82F6",
                  fontWeight: 600,
                  textDecoration: "underline",
                }}
              >
                {L("MAIL_MANAGER_SYNC_RESEND_MAIL")}
              </span>
            </a>
          ) : (
            ""
          ),
      },
      {
        title: L("MAIL_MANAGER_SYNC_SEND_TIME"),
        dataIndex: "creationTime",
        key: "creationTime",
        width: 150,
        render: (creationTime) => renderDateTime(creationTime),
      },
    ]

    const {
      managerSyncStore: { allMailSentLog, isLoading },
    } = props
    return (
      <div className="p-2 overflow-hidden">
        <DataTable
          multiActionComponent={renderFilterComponent()}
          onRefresh={getAll}
          createPermission={
            appPermissions.setting.createAndUpdatePrintingTemplate
          }
          pagination={{
            pageSize: maxResultCount,
            total: allMailSentLog?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey="id"
            columns={columns}
            dataSource={allMailSentLog?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: 1200,
              scrollToFirstRowOnChange: true,
              y: 600,
            }}
          />
        </DataTable>

        <Modal
          open={isModalOpen}
          onCancel={() => setIsModalOpen(false)}
          footer={null}
          width={800}
        >
          <div
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(modalViewContent) }}
          ></div>
        </Modal>
      </div>
    )
  })
)
export default withRouter(MailSyncManager)
