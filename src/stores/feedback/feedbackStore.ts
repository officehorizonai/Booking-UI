import { action, makeAutoObservable, observable } from "mobx"

import type { PagedResultDto } from "@services/dto/pagedResultDto"
import feedbackService from "@services/feedback/feedbackService"

class FeedbackStore {
  @observable isLoading: boolean = false
  @observable detailData!: any
  @observable tableData: PagedResultDto<any> = { items: [], totalCount: 0 }
  constructor() {
    makeAutoObservable(this)
    this.detailData = {}
    this.tableData = { items: [], totalCount: 0 }
  }

  @action
  async createOrUpdate(body: any) {
    if (!body.id) {
      const result = await feedbackService.create(body)
      this.detailData = result
      this.tableData.items.push(result)
    } else {
      const result = await feedbackService.update(body)
      this.tableData.items = this.tableData.items.map((x) => {
        if (x.id === body.id) x = result
        return x
      })
    }
  }

  @action
  async initDetail() {
    this.detailData = {
      id: undefined,
    }
  }

  @action
  async delete(id: number) {
    await feedbackService.delete(id)
    this.tableData.items = this.tableData.items.filter((x) => x.id !== id)
  }

  @action
  async get(id: number) {
    const result = await feedbackService.get(id)
    this.detailData = result
  }

  @action
  async getAll(params: any) {
    this.isLoading = true
    const result = await feedbackService
      .getAll(params)
      .finally(() => (this.isLoading = false))
    this.tableData = result
  }
}

export default FeedbackStore
