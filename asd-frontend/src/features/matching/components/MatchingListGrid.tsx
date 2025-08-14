import { chakra, Grid } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { ProfessionalCard } from "./ProfessionalCard";
import { ParentNeedCard } from "./ParentNeedCard";
import type { UserRole, ProfessionalCard as ProfessionalCardData, ParentNeedCard as ParentNeedCardData } from "../types";

interface MatchingListGridProps extends HTMLChakraProps<"div"> {
  userRole: UserRole;
  items: (ProfessionalCardData | ParentNeedCardData)[];
  onCardClick?: (id: string) => void;
  onChatClick?: (targetUser: { id: string; name: string; avatar: string; role: 'parent' | 'professional' }) => void;
}

const MatchingListGrid: FC<MatchingListGridProps> = (props) => {
  const { userRole, items, onCardClick, onChatClick, ...rest } = props;

  return (
    <chakra.div {...rest}>
      <Grid
        templateColumns={{
          base: "1fr",
          md: "repeat(2, 1fr)",
          lg: "repeat(3, 1fr)"
        }}
        gap="4"
      >
        {items.map((item) => {
          if (userRole === 'parent') {
            // Show professional cards to parents
            const professional = item as ProfessionalCardData;
            return (
              <ProfessionalCard
                key={professional.id}
                professional={professional}
                onCardClick={onCardClick}
                onChatClick={onChatClick}
              />
            );
          } else {
            // Show parent need cards to professionals
            const parentNeed = item as ParentNeedCardData;
            return (
              <ParentNeedCard
                key={parentNeed.id}
                parentNeed={parentNeed}
                onCardClick={onCardClick}
                onChatClick={onChatClick}
              />
            );
          }
        })}
      </Grid>
    </chakra.div>
  );
};

export { MatchingListGrid };