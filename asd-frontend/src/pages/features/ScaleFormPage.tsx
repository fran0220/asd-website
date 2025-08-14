import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useParams } from "react-router-dom";
import { ScaleForm } from "@/components/features/ScaleForm";

interface ScaleFormPageProps extends HTMLChakraProps<"div"> {}

const ScaleFormPage: FC<ScaleFormPageProps> = (props) => {
  const { scaleId } = useParams<{ scaleId: string }>();
  const { ...rest } = props;

  if (!scaleId) {
    return <div>Invalid scale ID</div>;
  }

  return <ScaleForm scaleId={scaleId} {...rest} />;
};

export { ScaleFormPage };