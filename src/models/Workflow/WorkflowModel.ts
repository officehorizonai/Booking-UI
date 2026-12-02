import { wfFieldTypes } from "../../lib/appconst"
import dayjs from "dayjs"

export class WorkflowModel {
  id: number
  uniqueId: string
  moduleId: number
  parentId: number
  description: string
  dueDate: Date
  startDate: Date
  closedDate: Date
  estimatedHours: number
  doneRatio: number
  creationTime: Date
  statusId: number
  status: any
  trackerId: number
  tracker: any
  roleId: number
  role: any
  solution: any
  assignedId: number
  watcherId: number
  assigned: any
  priorityId: number
  priority: any
  creatorUser: any
  customFields: any[]
  propertyPermissions: any[]
  customfieldObject: any
  subject: string
  assignedUsers?: any[]
  watcherUsers?: any[]

  constructor() {
    this.id = 0
    this.uniqueId = ""
    this.moduleId = 0
    this.parentId = 0
    this.description = ""
    this.dueDate = new Date()
    this.startDate = new Date()
    this.closedDate = new Date()
    this.estimatedHours = 0
    this.doneRatio = 0
    this.creationTime = new Date()
    this.statusId = 0
    this.status = {}
    this.trackerId = 0
    this.tracker = {}
    this.roleId = 0
    this.role = {}
    this.solution = ""
    this.assignedId = 0
    this.watcherId = 0
    this.assigned = {}
    this.priorityId = 0
    this.priority = {}
    this.creatorUser = {}
    this.customFields = []
    this.propertyPermissions = []
    this.customfieldObject = {}
    this.subject = ""
  }

  public static assign(obj) {
    if (!obj) return undefined
    const newObj = Object.assign(new WorkflowModel(), obj)
    newObj.dueDate = obj.dueDate
      ? dayjs(dayjs.utc(obj.dueDate).toDate()).local()
      : null
    newObj.startDate = obj.startDate
      ? dayjs(dayjs.utc(obj.startDate).toDate()).local()
      : null
    newObj.closedDate = obj.closedDate ? dayjs(obj.closedDate) : null
    newObj.watcherIds = obj.watcherIds ?? []
    newObj.assignedIds = obj.assignedIds ?? []
    newObj.statusId = obj.statusId || obj.status?.id
    newObj.trackerId = obj.trackerId || obj.tracker?.id
    newObj.roleId = obj.roleId || obj.role?.id
    newObj.priorityId = obj.priorityId || obj.priority?.id
    ;(newObj.customFields || []).forEach((item) => {
      if (item.fieldType === wfFieldTypes.dateTime) {
        item.value = item.value ? dayjs(item.value) : null
      }
    })

    newObj.assignedUsers = obj.assignedUsers
    newObj.watcherUsers = obj.watcherUsers
    return newObj
  }
}
