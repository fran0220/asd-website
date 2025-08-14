import {
  chakra,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  VStack,
  Text,
  Spinner,
  Alert,
  Box,
  Badge,
  HStack
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiInbox, FiSend, FiMail } from "react-icons/fi";
import { InvitationCard } from "./InvitationCard";
import type { InvitationWithDetails } from "../types";

interface InvitationDashboardProps extends HTMLChakraProps<"div"> {
  receivedInvitations: InvitationWithDetails[];
  sentInvitations: InvitationWithDetails[];
  isLoading?: boolean;
  error?: Error | null;
  onAccept?: (invitationId: string) => void;
  onReject?: (invitationId: string) => void;
  onCancel?: (invitationId: string) => void;
  pendingActions?: Set<string>;
}

const InvitationDashboard: FC<InvitationDashboardProps> = (props) => {
  const {
    receivedInvitations,
    sentInvitations,
    isLoading = false,
    error = null,
    onAccept,
    onReject,
    onCancel,
    pendingActions = new Set(),
    ...rest
  } = props;

  // Count pending invitations
  const pendingReceivedCount = receivedInvitations.filter(inv => 
    inv.status === 'pending' && new Date(inv.expiresAt) > new Date()
  ).length;
  
  const pendingSentCount = sentInvitations.filter(inv => 
    inv.status === 'pending' && new Date(inv.expiresAt) > new Date()
  ).length;

  const renderInvitationList = (
    invitations: InvitationWithDetails[], 
    type: 'received' | 'sent'
  ) => {
    if (isLoading) {
      return (
        <Box textAlign="center" py="8">
          <VStack gap="4">
            <Spinner size="lg" color={type === 'received' ? 'green.500' : 'blue.500'} />
            <Text color="gray.500">加载邀请信息...</Text>
          </VStack>
        </Box>
      );
    }

    if (error) {
      return (
        <Alert status="error" variant="subtle" rounded="md">
          <VStack align="start" gap="1">
            <Text fontWeight="600">加载失败</Text>
            <Text fontSize="sm">
              {error.message || '无法获取邀请信息，请稍后重试'}
            </Text>
          </VStack>
        </Alert>
      );
    }

    if (invitations.length === 0) {
      return (
        <Box textAlign="center" py="12">
          <VStack gap="4">
            <Box 
              p="4" 
              bg="gray.100" 
              rounded="full"
              display="inline-flex"
            >
              <FiMail 
                size="32" 
                color="var(--chakra-colors-gray-500)" 
              />
            </Box>
            
            <VStack gap="2">
              <Text fontWeight="600" fontSize="lg">
                {type === 'received' ? '暂无收到的邀请' : '暂无发出的邀请'}
              </Text>
              <Text color="gray.500" fontSize="sm" maxW="md" textAlign="center">
                {type === 'received' 
                  ? '当其他用户邀请您加入组织时，邀请将显示在这里。'
                  : '您发出的组织邀请将显示在这里。'
                }
              </Text>
            </VStack>
          </VStack>
        </Box>
      );
    }

    return (
      <VStack align="stretch" gap="4">
        {invitations.map((invitation) => (
          <InvitationCard
            key={invitation.id}
            invitation={invitation}
            type={type}
            onAccept={onAccept}
            onReject={onReject}
            onCancel={onCancel}
            isLoading={pendingActions.has(invitation.id)}
          />
        ))}
      </VStack>
    );
  };

  return (
    <chakra.div {...rest}>
      <Tabs variant="enclosed" size="sm">
        <TabList>
          <Tab>
            <HStack gap="2">
              <FiInbox size="16" />
              <Text>收到的邀请</Text>
              {pendingReceivedCount > 0 && (
                <Badge 
                  colorPalette="red" 
                  variant="solid" 
                  size="sm"
                  rounded="full"
                  minW="5"
                  textAlign="center"
                >
                  {pendingReceivedCount}
                </Badge>
              )}
            </HStack>
          </Tab>
          
          <Tab>
            <HStack gap="2">
              <FiSend size="16" />
              <Text>发出的邀请</Text>
              {pendingSentCount > 0 && (
                <Badge 
                  colorPalette="blue" 
                  variant="solid" 
                  size="sm"
                  rounded="full"
                  minW="5"
                  textAlign="center"
                >
                  {pendingSentCount}
                </Badge>
              )}
            </HStack>
          </Tab>
        </TabList>

        <TabPanels>
          {/* Received Invitations Panel */}
          <TabPanel p="4">
            {renderInvitationList(receivedInvitations, 'received')}
          </TabPanel>

          {/* Sent Invitations Panel */}
          <TabPanel p="4">
            {renderInvitationList(sentInvitations, 'sent')}
          </TabPanel>
        </TabPanels>
      </Tabs>
    </chakra.div>
  );
};

export { InvitationDashboard };