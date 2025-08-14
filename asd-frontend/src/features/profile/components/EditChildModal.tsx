import { 
  Dialog, Button, HStack, 
  Portal, CloseButton
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useForm } from "react-hook-form";
import type { ChildProfileInfo } from "../types";
import ChildFormFields, { type ChildFormData } from "./ChildFormFields";

interface EditChildModalProps extends Omit<HTMLChakraProps<"div">, "onSubmit"> {
  isOpen: boolean;
  onClose: () => void;
  childProfile: ChildProfileInfo | null; // null for adding new child
  onSubmit: (data: ChildFormData) => Promise<void>;
  isLoading?: boolean;
}

const EditChildModal: FC<EditChildModalProps> = (props) => {
  const { isOpen, onClose, childProfile, onSubmit, isLoading = false } = props;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ChildFormData>({
    defaultValues: {
      name: childProfile?.name || "",
      age: childProfile?.age || 5,
      gender: childProfile?.gender || "male",
      grade: childProfile?.grade || "",
      school: childProfile?.school || "",
      interests: childProfile?.interests.join(", ") || "",
      specialNeeds: childProfile?.specialNeeds || "",
      goals: childProfile?.goals || "",
    },
  });

  const handleFormSubmit = async (data: ChildFormData) => {
    try {
      await onSubmit(data);
      onClose();
      reset();
    } catch (error) {
      console.error("Child profile update failed:", error);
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
              <Dialog.Title>
                {childProfile ? "编辑儿童资料" : "添加儿童资料"}
              </Dialog.Title>
            </Dialog.Header>
            
            <Dialog.Body>
              <form onSubmit={handleSubmit(handleFormSubmit)}>
                <ChildFormFields
                  register={register}
                  errors={errors}
                  setValue={setValue}
                  isLoading={isLoading}
                  defaultGender={childProfile?.gender || "male"}
                />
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

export default EditChildModal;