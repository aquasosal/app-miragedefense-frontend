import { createContext, useState, useContext, ReactNode } from 'react';

export interface EmployeeTarget {
  id?: string;
  email: string;
  name: string;
  department?: string;
  position?: string;
}

export interface CampaignGroup {
  groupName: string;
  templateId: string;
  department?: string;
  employees: EmployeeTarget[];
}

interface CampaignState {
  campaignName: string;
  campaignDescription: string;
  selectedTemplate: string | null; // For single-template mode (backward compatibility)
  targets: EmployeeTarget[]; // For single-template mode (backward compatibility)
  isMultiGroup: boolean; // Flag to indicate if using multi-group mode
  groups: CampaignGroup[]; // For multi-group mode
  durationWeeks: number; // Training duration in weeks
}

interface CampaignCreationContextType {
  campaignState: CampaignState;
  setCampaignState: React.Dispatch<React.SetStateAction<CampaignState>>;
  addGroup: (group: CampaignGroup) => void;
  removeGroup: (index: number) => void;
  updateGroup: (index: number, group: CampaignGroup) => void;
}

const CampaignCreationContext = createContext<CampaignCreationContextType | undefined>(undefined);

export const CampaignCreationProvider = ({ children }: { children: ReactNode }) => {
  const [campaignState, setCampaignState] = useState<CampaignState>({
    campaignName: '',
    campaignDescription: '',
    selectedTemplate: null,
    targets: [],
    isMultiGroup: false,
    groups: [],
    durationWeeks: 4, // Default 4 weeks
  });

  const addGroup = (group: CampaignGroup) => {
    setCampaignState(prev => ({
      ...prev,
      groups: [...prev.groups, group],
      isMultiGroup: true,
    }));
  };

  const removeGroup = (index: number) => {
    setCampaignState(prev => ({
      ...prev,
      groups: prev.groups.filter((_, i) => i !== index),
    }));
  };

  const updateGroup = (index: number, group: CampaignGroup) => {
    setCampaignState(prev => ({
      ...prev,
      groups: prev.groups.map((g, i) => (i === index ? group : g)),
    }));
  };

  return (
    <CampaignCreationContext.Provider
      value={{
        campaignState,
        setCampaignState,
        addGroup,
        removeGroup,
        updateGroup,
      }}
    >
      {children}
    </CampaignCreationContext.Provider>
  );
};

export const useCampaignCreation = () => {
  const context = useContext(CampaignCreationContext);
  if (!context) {
    throw new Error('useCampaignCreation must be used within a CampaignCreationProvider');
  }
  return context;
};
