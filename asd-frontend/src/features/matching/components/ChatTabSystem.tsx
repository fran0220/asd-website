import { 
  chakra, 
  Drawer, 
  Portal, 
  Tabs, 
  HStack, 
  VStack,
  Box,
  Text,
  Badge,
  Button,
  IconButton
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FiX, FiMessageCircle, FiMinus } from "react-icons/fi";
import { useChatTabsStore } from "../store/chatTabsStore";
import { ChatTab } from "./ChatTab";

interface ChatTabSystemProps extends HTMLChakraProps<"div"> {
  // Additional props if needed
}

const ChatTabSystem: FC<ChatTabSystemProps> = (props) => {
  const { ...rest } = props;
  
  const {
    tabs,
    activeTabId,
    isOpen,
    setIsOpen,
    switchTab,
    removeTab,
  } = useChatTabsStore();

  const activeTab = tabs.find(tab => tab.id === activeTabId);

  const handleCloseDrawer = () => {
    setIsOpen(false);
  };

  const handleTabClose = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removeTab(tabId);
  };

  if (!tabs.length) {
    return null;
  }

  return (
    <chakra.div {...rest}>
      <Drawer.Root 
        open={isOpen} 
        onOpenChange={(e) => setIsOpen(e.open)}
        placement={{ base: "bottom", md: "end" }}
        size={{ base: "full", md: "lg" }}
      >
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content 
              roundedTop={{ base: "l3", md: "0" }}
              h={{ base: "85vh", md: "auto" }}
              maxH={{ base: "85vh", md: "90vh" }}
            >
              <Drawer.Header borderBottomWidth="1px" p="4">
                <HStack justify="space-between" w="full">
                  <HStack gap="2" align="center">
                    <FiMessageCircle />
                    <Text fontWeight="600" fontSize="lg">
                      聊天咨询
                    </Text>
                    <Badge colorPalette="blue" variant="subtle" size="sm">
                      {tabs.length}/{5}
                    </Badge>
                  </HStack>
                  
                  <HStack gap="1">
                    <IconButton
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsOpen(false)}
                      aria-label="最小化"
                    >
                      <FiMinus />
                    </IconButton>
                    <Drawer.CloseTrigger asChild>
                      <IconButton size="sm" variant="ghost" aria-label="关闭">
                        <FiX />
                      </IconButton>
                    </Drawer.CloseTrigger>
                  </HStack>
                </HStack>
              </Drawer.Header>

              <Drawer.Body p="0">
                <Tabs.Root 
                  value={activeTabId || undefined}
                  onValueChange={(e) => switchTab(e.value!)}
                  variant="line"
                  h="full"
                >
                  {/* Tab Headers */}
                  <Box borderBottomWidth="1px" px="4" py="2">
                    <Tabs.List 
                      gap="0" 
                      overflowX="auto" 
                      maxW="full"
                      css={{
                        scrollbarWidth: 'thin',
                        '&::-webkit-scrollbar': {
                          height: '4px'
                        },
                        '&::-webkit-scrollbar-track': {
                          background: 'transparent'
                        },
                        '&::-webkit-scrollbar-thumb': {
                          background: 'rgba(0,0,0,0.2)',
                          borderRadius: '2px'
                        }
                      }}
                    >
                      {tabs.map((tab) => (
                        <Tabs.Trigger 
                          key={tab.id}
                          value={tab.id}
                          position="relative"
                          minW="fit-content"
                          px={{ base: "2", md: "3" }}
                          py="2"
                          fontSize="sm"
                          whiteSpace="nowrap"
                          maxW={{ base: "120px", md: "none" }}
                        >
                          <HStack gap="2" align="center">
                            <Text 
                              maxW={{ base: "80px", md: "none" }}
                              isTruncated
                            >
                              {tab.targetUserInfo.name}
                            </Text>
                            {tab.unreadCount > 0 && (
                              <Badge 
                                colorPalette="red" 
                                variant="solid" 
                                size="sm"
                                minW="5"
                                h="5"
                                fontSize="xs"
                                borderRadius="full"
                              >
                                {tab.unreadCount > 99 ? '99+' : tab.unreadCount}
                              </Badge>
                            )}
                            <IconButton
                              size="2xs"
                              variant="ghost"
                              onClick={(e) => handleTabClose(tab.id, e)}
                              aria-label="关闭聊天"
                              _hover={{
                                bg: "red.100",
                                color: "red.600"
                              }}
                            >
                              <FiX />
                            </IconButton>
                          </HStack>
                        </Tabs.Trigger>
                      ))}
                    </Tabs.List>
                  </Box>

                  {/* Tab Contents */}
                  <Tabs.ContentGroup flex="1" overflow="hidden">
                    {tabs.map((tab) => (
                      <Tabs.Content 
                        key={tab.id}
                        value={tab.id}
                        h="full"
                        p="0"
                      >
                        <ChatTab 
                          tab={tab}
                          h="full"
                        />
                      </Tabs.Content>
                    ))}
                  </Tabs.ContentGroup>
                </Tabs.Root>
              </Drawer.Body>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </chakra.div>
  );
};

export { ChatTabSystem };