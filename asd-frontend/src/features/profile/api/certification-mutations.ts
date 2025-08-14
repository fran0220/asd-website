import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "../hooks/useProfile";
import type { CertificationStatusData } from "../components/CertificationStatus";

// Certification status query
export const useCertificationStatus = () => {
  return useQuery({
    queryKey: profileKeys.certification('current_user_id'),
    queryFn: async (): Promise<CertificationStatusData> => {
      // TODO: Replace with actual API call
      console.log("Fetching certification status...");
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock certification data - replace with real API
      const mockCertification: CertificationStatusData = {
        overallStatus: "pending",
        documents: [
          {
            id: "doc1",
            name: "教育学学位证书",
            type: "education",
            status: "approved",
            uploadDate: "2025-01-01",
            expiryDate: "2030-01-01",
            fileUrl: "/documents/education.pdf",
          },
          {
            id: "doc2", 
            name: "心理咨询师执业证书",
            type: "license",
            status: "pending",
            uploadDate: "2025-01-15",
            notes: "正在审核中"
          }
        ],
        feedback: "请补充相关工作经历证明材料"
      };
      
      return mockCertification;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Certification upload mutation
export const useUploadCertification = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: {
      type: "education" | "license" | "experience" | "portfolio";
      name: string;
      notes?: string;
      file: File;
    }) => {
      // TODO: Replace with actual file upload and certification API
      console.log("Uploading certification:", data.name, data.type, data.file.name);
      
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock upload result
      const newDocument = {
        id: `doc_${Date.now()}`,
        name: data.name,
        type: data.type,
        status: "pending" as const,
        uploadDate: new Date().toISOString().split('T')[0],
        fileUrl: `https://example.com/docs/${Date.now()}_${data.file.name}`,
        notes: data.notes,
      };
      
      return newDocument;
    },
    onSuccess: (newDocument) => {
      // Update certification data in cache
      queryClient.setQueryData(
        profileKeys.certification('current_user_id'),
        (old: CertificationStatusData | undefined) => ({
          ...old,
          overallStatus: "pending" as const,
          documents: [...(old?.documents || []), newDocument],
        })
      );
    },
    onError: (error) => {
      console.error("Certification upload failed:", error);
    }
  });
};

// Certification resubmission mutation
export const useResubmitCertification = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      // TODO: Replace with actual API call
      console.log("Resubmitting certification for review...");
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return { success: true, message: "认证材料已重新提交审核" };
    },
    onSuccess: () => {
      // Update certification status to pending
      queryClient.setQueryData(
        profileKeys.certification('current_user_id'),
        (old: CertificationStatusData | undefined) => ({
          ...old,
          overallStatus: "pending" as const,
          feedback: "材料已重新提交，正在审核中...",
        })
      );
    },
    onError: (error) => {
      console.error("Certification resubmission failed:", error);
    }
  });
};