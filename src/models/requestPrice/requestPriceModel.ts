export class RequestPriceModel {
  id: any
  constructor() {
    this.id = undefined
  }

  public static assign(obj) {
    if (!obj) return undefined

    const newObj = Object.assign(new RequestPriceModel(), obj)

    newObj.units = obj.units?.map((unit) => {
      return { ...unit, unitName: unit.unit?.unitName }
    })

    return newObj
  }

  public static assigns<T>(objs) {
    const results: any[] = []
    objs?.forEach((item) => results.push(this.assign(item)))
    return results
  }
}
