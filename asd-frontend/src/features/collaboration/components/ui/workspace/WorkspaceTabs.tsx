import {
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  HStack,
  Text
} from "@chakra-ui/react";
import type { FC, ReactNode } from "react";
import { FiUsers, FiBookOpen, FiCreditCard, FiBrain } from "react-icons/fi";

interface WorkspaceTabsProps {
  memberTab: ReactNode;
  courseTab: ReactNode;
  financeTab: ReactNode;
  aiInsightsTab: ReactNode;
}

const WorkspaceTabs: FC<WorkspaceTabsProps> = ({ memberTab, courseTab, financeTab, aiInsightsTab }) => {
  return (
    <Tabs variant="enclosed" size="md">
      <TabList>
        <Tab>
          <HStack gap="2">
            <FiUsers size="16" />
            <Text>成员管理</Text>
          </HStack>
        </Tab>
        
        <Tab>
          <HStack gap="2">
            <FiBookOpen size="16" />
            <Text>课程市场</Text>
          </HStack>
        </Tab>
        
        <Tab>
          <HStack gap="2">
            <FiCreditCard size="16" />
            <Text>财务管理</Text>
          </HStack>
        </Tab>
        
        <Tab>
          <HStack gap="2">
            <FiBrain size="16" />
            <Text>AI洞察</Text>
          </HStack>
        </Tab>
      </TabList>

      <TabPanels>
        <TabPanel p="0" pt="6">
          {memberTab}
        </TabPanel>

        <TabPanel p="0" pt="6">
          {courseTab}
        </TabPanel>

        <TabPanel p="0" pt="6">
          {financeTab}
        </TabPanel>

        <TabPanel p="0" pt="6">
          {aiInsightsTab}
        </TabPanel>
      </TabPanels>
    </Tabs>
  );
};

export { WorkspaceTabs };