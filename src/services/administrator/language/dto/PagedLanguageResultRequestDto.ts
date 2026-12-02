import { PagedFilterAndSortedRequest } from "../../../dto/pagedFilterAndSortedRequest"

export interface PagedLanguageTextResultRequestDto
  extends PagedFilterAndSortedRequest {
  keyword?: string
  sorting?: string
  sourceName?: string
  baseLanguageName?: string
  targetLanguageName?: string
  targetValueFilter?: string
  filterText?: string
}
