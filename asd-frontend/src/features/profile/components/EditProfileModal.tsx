import { 
  Dialog, Button, VStack, HStack, Input, Textarea, 
  Portal, CloseButton, Text
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useForm } from "react-hook-form";
import type { UserProfile, ProfileFormData } from "../types";
import ProfessionalFormFields from "./ProfessionalFormFields";

interface EditProfileModalProps extends Omit<HTMLChakraProps<"div">, "onSubmit"> {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSubmit: (data: ProfileFormData) => Promise<void>;
  isLoading?: boolean;
}

const EditProfileModal: FC<EditProfileModalProps> = (props) => {
  const { isOpen, onClose, profile, onSubmit, isLoading = false } = props;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ProfileFormData>({
    defaultValues: {
      name: profile.name || "",
      phone: profile.phone || "",
      address: profile.address || "",
      bio: profile.bio || "",
      serviceMode: "both",
    },
  });

  const handleFormSubmit = async (data: ProfileFormData) => {
    try {
      await onSubmit(data);
      onClose();
      reset();
    } catch (error) {
      console.error("Profile update failed:", error);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(details) => !details.open && handleClose()}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content maxW="md" mx="4">
            <Dialog.Header>
              <Dialog.Title>编辑个人信息</Dialog.Title>
            </Dialog.Header>
            
            <Dialog.Body>
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                <VStack gap="4" align="stretch">
                  {/* Name Field */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">姓名 *</Text>
                    <Input
                      {...register("name", { 
                        required: "请输入姓名",
                        minLength: { value: 2, message: "姓名至少需要2个字符" }
                      })}
                      placeholder="请输入您的姓名"
                      disabled={isLoading}
                      borderColor={errors.name ? "red.500" : "border"}
                    />
                    {errors.name && (
                      <Text fontSize="xs" color="red.500">
                        {errors.name.message}
                      </Text>
                    )}
                  </VStack>

                  {/* Phone Field */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">手机号码</Text>
                    <Input
                      {...register("phone", {
                        pattern: {
                          value: /^1[3-9]\d{9}$/,
                          message: "请输入有效的手机号码"
                        }
                      })}
                      placeholder="请输入手机号码"
                      disabled={isLoading}
                      borderColor={errors.phone ? "red.500" : "border"}
                    />
                    {errors.phone && (
                      <Text fontSize="xs" color="red.500">
                        {errors.phone.message}
                      </Text>
                    )}
                  </VStack>

                  {/* Address Field */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">地址</Text>
                    <Input
                      {...register("address")}
                      placeholder="请输入您的地址"
                      disabled={isLoading}
                    />
                  </VStack>

                  {/* Bio Field */}
                  <VStack align="start" gap="1">
                    <Text fontSize="sm" fontWeight="medium">个人简介</Text>
                    <Textarea
                      {...register("bio", {
                        maxLength: { value: 200, message: "个人简介最多200字符" }
                      })}
                      placeholder="介绍一下自己..."
                      rows={4}
                      disabled={isLoading}
                      resize="vertical"
                      borderColor={errors.bio ? "red.500" : "border"}
                    />
                    {errors.bio && (
                      <Text fontSize="xs" color="red.500">
                        {errors.bio.message}
                      </Text>
                    )}
                  </VStack>

                  {/* Professional Fields - Show only if user is professional */}
                  {profile.role === "professional" && (
                    <ProfessionalFormFields
                      register={register}
                      errors={errors}
                      setValue={setValue}
                      isLoading={isLoading}
                    />
                  )}
                </VStack>
              </form>
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap="3" justify="end" w="full">
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline" disabled={isLoading} onClick={handleClose}>
                    取消
                  </Button>
                </Dialog.ActionTrigger>
                <Button
                  type="submit"
                  colorPalette="blue"
                  loading={isLoading}
                  onClick={handleSubmit(handleFormSubmit)}
                >
                  保存
                </Button>
              </HStack>
            </Dialog.Footer>

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" disabled={isLoading} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default EditProfileModal;