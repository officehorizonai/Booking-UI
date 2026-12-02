import { GetApiServicesAppCommissionGetProductsParams } from "src/api/model"

/**
 * Params for Commission/GetProducts.
 * When blockIds is present, blockId must NOT be sent.
 */
export const buildGetProductsParams = (
  projectId: number | undefined,
  blockIds: string | undefined,
  blockId?: number
): GetApiServicesAppCommissionGetProductsParams =>
  blockIds ? { projectId, blockIds } : { projectId, blockId: blockId || 0 }
