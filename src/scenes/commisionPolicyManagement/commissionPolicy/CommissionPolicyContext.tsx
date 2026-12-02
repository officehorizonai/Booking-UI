import React, { createContext, useContext, useState, ReactNode } from 'react'
import { SDJCRMApplicationCommissionCommissionCreateDto } from 'src/api/model'

interface CommissionPolicyContextType {
  detailData: SDJCRMApplicationCommissionCommissionCreateDto | null
  setDetailData: (data: SDJCRMApplicationCommissionCommissionCreateDto | null) => void
}

const CommissionPolicyContext = createContext<CommissionPolicyContextType | undefined>(undefined)

export const useCommissionPolicyContext = () => {
  const context = useContext(CommissionPolicyContext)
  if (!context) {
    throw new Error('useCommissionPolicyContext must be used within CommissionPolicyProvider')
  }
  return context
}

interface CommissionPolicyProviderProps {
  children: ReactNode
}

export const CommissionPolicyProvider: React.FC<CommissionPolicyProviderProps> = ({ children }) => {
  const [detailData, setDetailData] = useState<SDJCRMApplicationCommissionCommissionCreateDto | null>(null)

  return (
    <CommissionPolicyContext.Provider value={{ detailData, setDetailData }}>
      {children}
    </CommissionPolicyContext.Provider>
  )
}
