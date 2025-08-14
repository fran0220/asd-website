import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChakraProvider } from '@chakra-ui/react';
import CertificationStatus from '../CertificationStatus';
import { system } from '../../../../styles/theme';
import type { CertificationStatusData, CertificationDocument } from '../CertificationStatus';

// Test wrapper
const renderWithChakra = (component: React.ReactElement) => {
  return render(
    <ChakraProvider value={system}>
      {component}
    </ChakraProvider>
  );
};

// Mock certification data
const mockDocument: CertificationDocument = {
  id: 'doc-1',
  name: '计算机科学学位证书',
  type: 'education',
  status: 'approved',
  uploadDate: '2024-01-15T00:00:00.000Z',
  fileUrl: '/mock-files/degree.pdf',
  notes: '学士学位证书扫描件'
};

const mockCertificationData: CertificationStatusData = {
  overallStatus: 'approved',
  documents: [mockDocument],
  approvalDate: '2024-02-01T00:00:00.000Z',
  expiryDate: '2025-02-01T00:00:00.000Z'
};

const mockProps = {
  certification: mockCertificationData,
  onUpload: vi.fn(),
  onResubmit: vi.fn(),
  isLoading: false
};

describe('CertificationStatus Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Empty State', () => {
    it('renders empty state when no certification data', () => {
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={null} 
        />
      );
      
      expect(screen.getByText('专业认证')).toBeInTheDocument();
      expect(screen.getByText('完成专业认证')).toBeInTheDocument();
      expect(screen.getByText('开始认证')).toBeInTheDocument();
      expect(screen.getByText(/上传您的学历证明/)).toBeInTheDocument();
    });

    it('calls onUpload when start certification button is clicked', () => {
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={null} 
        />
      );
      
      const startButton = screen.getByText('开始认证');
      fireEvent.click(startButton);
      
      expect(mockProps.onUpload).toHaveBeenCalledTimes(1);
    });
  });

  describe('Approved Status', () => {
    it('renders approved certification status correctly', () => {
      renderWithChakra(<CertificationStatus {...mockProps} />);
      
      expect(screen.getByText('已认证')).toBeInTheDocument();
      expect(screen.getByText('您的专业资格已通过认证')).toBeInTheDocument();
      expect(screen.getByText(/认证日期:/)).toBeInTheDocument();
      expect(screen.getByText(/有效期至:/)).toBeInTheDocument();
    });

    it('displays document list for approved status', () => {
      renderWithChakra(<CertificationStatus {...mockProps} />);
      
      expect(screen.getByText('认证材料')).toBeInTheDocument();
      expect(screen.getByText('学历证明')).toBeInTheDocument();
      expect(screen.getByText('计算机科学学位证书')).toBeInTheDocument();
      expect(screen.getByText('已通过')).toBeInTheDocument();
    });
  });

  describe('Pending Status', () => {
    it('renders pending status with progress bar', () => {
      const pendingData = {
        ...mockCertificationData,
        overallStatus: 'pending' as const,
        documents: [
          { ...mockDocument, status: 'approved' as const },
          { ...mockDocument, id: 'doc-2', name: '执业证书', type: 'license' as const, status: 'pending' as const }
        ]
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={pendingData} 
        />
      );
      
      expect(screen.getByText('审核中')).toBeInTheDocument();
      expect(screen.getByText('您的材料正在审核中，请耐心等待')).toBeInTheDocument();
      expect(screen.getByText('已完成 1 / 2 项材料')).toBeInTheDocument();
      expect(screen.getByText('50%')).toBeInTheDocument();
    });
  });

  describe('Rejected Status', () => {
    it('renders rejected status with feedback and resubmit button', () => {
      const rejectedData = {
        ...mockCertificationData,
        overallStatus: 'rejected' as const,
        feedback: '学历证明不清晰，请重新上传'
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={rejectedData} 
        />
      );
      
      expect(screen.getByText('未通过')).toBeInTheDocument();
      expect(screen.getByText('请根据反馈意见重新提交材料')).toBeInTheDocument();
      expect(screen.getByText('审核意见')).toBeInTheDocument();
      expect(screen.getByText('学历证明不清晰，请重新上传')).toBeInTheDocument();
      expect(screen.getByText('重新提交')).toBeInTheDocument();
    });

    it('calls onResubmit when resubmit button is clicked', () => {
      const rejectedData = {
        ...mockCertificationData,
        overallStatus: 'rejected' as const
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={rejectedData} 
        />
      );
      
      const resubmitButton = screen.getByText('重新提交');
      fireEvent.click(resubmitButton);
      
      expect(mockProps.onResubmit).toHaveBeenCalledTimes(1);
    });
  });

  describe('Incomplete Status', () => {
    it('renders incomplete status with upload button', () => {
      const incompleteData = {
        ...mockCertificationData,
        overallStatus: 'incomplete' as const,
        documents: []
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={incompleteData} 
        />
      );
      
      expect(screen.getByText('待完善')).toBeInTheDocument();
      expect(screen.getByText('请上传必要的认证材料')).toBeInTheDocument();
      expect(screen.getByText('补充材料')).toBeInTheDocument();
    });

    it('calls onUpload when supplement materials button is clicked', () => {
      const incompleteData = {
        ...mockCertificationData,
        overallStatus: 'incomplete' as const
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={incompleteData} 
        />
      );
      
      const uploadButton = screen.getByText('补充材料');
      fireEvent.click(uploadButton);
      
      expect(mockProps.onUpload).toHaveBeenCalledTimes(1);
    });
  });

  describe('Document Display', () => {
    it('displays multiple documents correctly', () => {
      const multiDocData = {
        ...mockCertificationData,
        documents: [
          mockDocument,
          {
            id: 'doc-2',
            name: '执业资格证书',
            type: 'license' as const,
            status: 'pending' as const,
            uploadDate: '2024-01-20T00:00:00.000Z'
          }
        ]
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={multiDocData} 
        />
      );
      
      expect(screen.getByText('学历证明')).toBeInTheDocument();
      expect(screen.getByText('执业许可')).toBeInTheDocument();
      expect(screen.getByText('计算机科学学位证书')).toBeInTheDocument();
      expect(screen.getByText('执业资格证书')).toBeInTheDocument();
    });

    it('displays document status badges correctly', () => {
      const mixedStatusData = {
        ...mockCertificationData,
        documents: [
          { ...mockDocument, status: 'approved' as const },
          { ...mockDocument, id: 'doc-2', status: 'pending' as const },
          { ...mockDocument, id: 'doc-3', status: 'rejected' as const },
          { ...mockDocument, id: 'doc-4', status: 'expired' as const }
        ]
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={mixedStatusData} 
        />
      );
      
      expect(screen.getByText('已通过')).toBeInTheDocument();
      expect(screen.getByText('待审核')).toBeInTheDocument();
      expect(screen.getByText('未通过')).toBeInTheDocument();
      expect(screen.getByText('已过期')).toBeInTheDocument();
    });

    it('displays document upload dates', () => {
      renderWithChakra(<CertificationStatus {...mockProps} />);
      
      expect(screen.getByText('2024/1/15')).toBeInTheDocument();
    });

    it('displays document notes when available', () => {
      renderWithChakra(<CertificationStatus {...mockProps} />);
      
      expect(screen.getByText('学士学位证书扫描件')).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('disables buttons when loading', () => {
      const rejectedData = {
        ...mockCertificationData,
        overallStatus: 'rejected' as const
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={rejectedData} 
          isLoading={true} 
        />
      );
      
      const resubmitButton = screen.getByText('重新提交');
      expect(resubmitButton).toBeDisabled();
    });
  });

  describe('Progress Calculation', () => {
    it('calculates progress correctly for mixed document statuses', () => {
      const mixedData = {
        ...mockCertificationData,
        overallStatus: 'pending' as const,
        documents: [
          { ...mockDocument, status: 'approved' as const },
          { ...mockDocument, id: 'doc-2', status: 'approved' as const },
          { ...mockDocument, id: 'doc-3', status: 'pending' as const },
          { ...mockDocument, id: 'doc-4', status: 'rejected' as const }
        ]
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={mixedData} 
        />
      );
      
      expect(screen.getByText('已完成 2 / 4 项材料')).toBeInTheDocument();
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('shows 100% progress when all documents are approved', () => {
      const allApprovedData = {
        ...mockCertificationData,
        overallStatus: 'pending' as const,
        documents: [
          { ...mockDocument, status: 'approved' as const },
          { ...mockDocument, id: 'doc-2', status: 'approved' as const }
        ]
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={allApprovedData} 
        />
      );
      
      expect(screen.getByText('已完成 2 / 2 项材料')).toBeInTheDocument();
      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper button roles and labels', () => {
      const rejectedData = {
        ...mockCertificationData,
        overallStatus: 'rejected' as const
      };
      
      renderWithChakra(
        <CertificationStatus 
          {...mockProps} 
          certification={rejectedData} 
        />
      );
      
      expect(screen.getByRole('button', { name: '重新提交' })).toBeInTheDocument();
    });

    it('maintains semantic structure with headings', () => {
      renderWithChakra(<CertificationStatus {...mockProps} />);
      
      expect(screen.getByText('专业认证')).toBeInTheDocument();
      expect(screen.getByText('认证材料')).toBeInTheDocument();
    });
  });
});