import { chakra, HStack, Input, Button, Text, InputGroup, Box } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useForm } from "react-hook-form";
import { FiSend } from "react-icons/fi";

interface MessageFormData {
  content: string;
}

interface ChatInputProps extends HTMLChakraProps<"form"> {
  onSendMessage: (content: string) => Promise<void>;
  isSending: boolean;
  disabled?: boolean;
}

const ChatInput: FC<ChatInputProps> = (props) => {
  const { onSendMessage, isSending, disabled = false, ...rest } = props;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isValid }
  } = useForm<MessageFormData>({
    mode: "onChange",
    defaultValues: {
      content: ""
    }
  });

  const content = watch("content");

  const onSubmit = async (data: MessageFormData) => {
    if (!data.content.trim() || isSending || disabled) return;

    try {
      await onSendMessage(data.content.trim());
      reset(); // Reset form only on success
    } catch (error) {
      console.error('发送消息失败:', error);
      // Form is not reset on error, allowing user to retry
    }
  };

  const canSend = isValid && content?.trim() && !isSending && !disabled;

  return (
    <chakra.form onSubmit={handleSubmit(onSubmit)} {...rest}>
      <Box p="3" borderTopWidth="1px" borderTopColor="gray.200">
        <HStack gap="2">
          <InputGroup flex="1">
            <Input
              {...register("content", { 
                required: "请输入消息内容",
                minLength: { value: 1, message: "消息不能为空" }
              })}
              placeholder="输入消息..."
              disabled={disabled || isSending}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (canSend) {
                    handleSubmit(onSubmit)();
                  }
                }
              }}
            />
          </InputGroup>
          
          <Button
            type="submit"
            size="sm"
            colorScheme="blue"
            disabled={!canSend}
            loading={isSending}
          >
            <FiSend />
            <Text display={{ base: "none", md: "block" }}>发送</Text>
          </Button>
        </HStack>
      </Box>
    </chakra.form>
  );
};

export { ChatInput };