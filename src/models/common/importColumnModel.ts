/* Emails Input */
interface optionModel {
  id: number
  name: string
  [key: string]: any
}

export class ImportColumnModel {
  minLength?: number | null
  maxLength?: number | null
  isRequired?: boolean
  dataType?: string
  columnName?: string
  displayName?: string
  options?: optionModel[]

  constructor(columnName?, displayName?) {
    this.columnName = columnName
    this.displayName = displayName
  }
}
export class ExportConfigModel {
  isRequired?: boolean
  isSelected?: boolean
  columnName?: string
  displayName?: string

  constructor(columnName?, displayName?) {
    this.columnName = columnName
    this.displayName = displayName
  }
}
