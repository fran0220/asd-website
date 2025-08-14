import {
  chakra,
  DialogActionTrigger,
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  VStack,
  HStack,
  Text,
  Avatar,
  Badge,
  Textarea,
  Button,
  Alert
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useForm } from "react-hook-form";
import { FiSend, FiX } from "react-icons/fi";
import { useCreateCollaborationInvite } from "../api";
import { useChatTabsStore } from "../store/chatTabsStore";

interface CollaborationInviteModalProps extends HTMLChakraProps<"div"> {
  isOpen: boolean;
  onClose: () => void;
  receiverId: string;
  receiverName: string;
  receiverAvatar: string;
  receiverRole: 'parent' | 'professional';
  tabId: string; // For updating invite status in store
  onSuccess?: () => void;
}

interface InviteFormData {
  message: string;
}

const CollaborationInviteModal: FC<CollaborationInviteModalProps> = (props) => {
  const { 
    isOpen, 
    onClose, 
    receiverId, 
    receiverName, 
    receiverAvatar,
    receiverRole,
    tabId,
    onSuccess,
    ...rest 
  } = props;
  
  const { setInviteSent } = useChatTabsStore();
  const createInviteMutation = useCreateCollaborationInvite();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid }
  } = useForm<InviteFormData>({
    mode: "onChange",
    defaultValues: {
      message: generateDefaultMessage(receiverName, receiverRole)
    }
  });

  const messageContent = watch("message");
  const isSubmitting = createInviteMutation.isPending;

  function generateDefaultMessage(name: string, role: 'parent' | 'professional'): string {
    if (role === 'professional') {
      return `您好 ${name}，我对您的专业服务很感兴趣，希望能够建立合作关系。期待与您进一步沟通具体的合作细节。`;
    } else {
      return `您好 ${name}，我认为我的专业能力能够很好地帮助您的孩子，希望能够与您建立合作关系，共同促进孩子的成长发展。`;
    }
  }

  const handleFormSubmit = async (data: InviteFormData) => {
    try {
      await createInviteMutation.mutateAsync({
        receiverId,
        message: data.message.trim(),
        fromChatId: `chat-${receiverId}-${tabId}`
      });

      // Update invite sent status in store
      setInviteSent(tabId, true);
      
      // Call success callback if provided
      onSuccess?.();
      
      // Close modal and reset form
      onClose();
      reset();
      
    } catch (error) {
      // Error handling is done by the mutation's onError callback
      console.error('Invite submission failed:', error);
    }
  };

  const handleCancel = () => {
    onClose();
    reset();
  };

  return (
    <DialogRoot 
      open={isOpen} 
      onOpenChange={(details) => !details.open && onClose()}
      size="md"
      placement="center"
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>发起合作邀请</DialogTitle>
          <DialogCloseTrigger />
        </DialogHeader>
        
        <DialogBody>
          <chakra.div {...rest}>
            <VStack gap="4" align="stretch">
              {/* Receiver Info */}
              <HStack 
                gap="3" 
                p="3" 
                bg="blue.50" 
                rounded="md" 
                align="center"
              >
                <Avatar.Root size="md">
                  <Avatar.Image src={receiverAvatar} alt={receiverName} />
                  <Avatar.Fallback>{receiverName.charAt(0)}</Avatar.Fallback>
                </Avatar.Root>
                
                <VStack align="start" gap="1" flex="1">
                  <Text fontWeight="600" fontSize="md">
                    {receiverName}
                  </Text>
                  <Badge 
                    colorPalette={receiverRole === 'professional' ? 'blue' : 'green'}
                    variant="subtle"
                    size="sm"
                  >
                    {receiverRole === 'professional' ? '专业咨询师' : '家长用户'}
                  </Badge>
                </VStack>
              </HStack>

              {/* Form */}
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                <VStack gap="4" align="stretch">
                  <VStack align="start" gap="2">
                    <Text fontSize="sm" fontWeight="600">
                      邀请消息
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      请向对方简要介绍您的合作意向和期望
                    </Text>
                    
                    <Textarea
                      {...register("message", {
                        required: "请输入邀请消息",
                        minLength: {
                          value: 10,
                          message: "邀请消息至少需要10个字符"
                        },
                        maxLength: {
                          value: 500,
                          message: "邀请消息不能超过500个字符"
                        },
                        validate: value => {
                          if (!value.trim()) {
                            return "请输入邀请消息";
                          }
                          return true;
                        }
                      })}
                      placeholder="请输入您的邀请消息..."
                      size="md"
                      rows={4}
                      resize="vertical"
                      maxLength={500}
                      disabled={isSubmitting}
                    />
                    
                    <HStack justify="space-between" w="full">
                      <Text fontSize="xs" color="gray.500">
                        {messageContent?.length || 0} / 500
                      </Text>
                      {errors.message && (
                        <Text fontSize="xs" color="red.500">
                          {errors.message.message}
                        </Text>
                      )}
                    </HStack>
                  </VStack>

                  {/* Error Display */}
                  {createInviteMutation.error && (
                    <Alert status="error" variant="subtle">
                      <VStack align="start" gap="1">
                        <Text fontSize="sm" fontWeight="600">发送失败</Text>
                        <Text fontSize="sm">
                          {createInviteMutation.error instanceof Error 
                            ? createInviteMutation.error.message 
                            : '请检查网络连接后重试'}
                        </Text>
                      </VStack>
                    </Alert>
                  )}
                </VStack>
              </form>
            </VStack>
          </chakra.div>
        </DialogBody>
        
        <DialogFooter>
          <HStack gap="3">
            <DialogActionTrigger asChild>
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                <FiX />
                取消
              </Button>
            </DialogActionTrigger>
            
            <Button
              type="submit"
              colorPalette="blue"
              onClick={handleSubmit(handleFormSubmit)}
              disabled={!isValid || isSubmitting}
              loading={isSubmitting}
            >
              <FiSend />
              发送邀请
            </Button>
          </HStack>
        </DialogFooter>
      </DialogContent>
    </DialogRoot>
  );
};

export { CollaborationInviteModal };