import { chakra } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { 
  FiHeart, 
  FiUsers, 
  FiMessageCircle, 
  FiGrid, 
  FiUser 
} from "react-icons/fi";

type AppLayoutProps = HTMLChakraProps<"div">

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { path: "/app/matching", label: "匹配", icon: FiHeart },
  { path: "/app/collaboration", label: "合作", icon: FiUsers },
  { path: "/app/ai-assistant", label: "AI助手", icon: FiMessageCircle },
  { path: "/app/features", label: "功能", icon: FiGrid },
  { path: "/app/profile", label: "个人", icon: FiUser },
];

const AppLayout: FC<AppLayoutProps> = (props) => {
  const { ...rest } = props;
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <chakra.div 
      display="flex"
      flexDirection="column"
      minH="100vh"
      {...rest}
    >
      <chakra.main flex="1" overflow="hidden">
        <Outlet />
      </chakra.main>
      
      <chakra.nav 
        position="fixed"
        bottom="0"
        left="0" 
        right="0"
        bg="white"
        borderTop="1px solid"
        borderColor="gray.200"
        px="4"
        py="2"
        zIndex="1000"
        role="navigation"
        aria-label="主导航"
      >
        <chakra.div 
          display="flex"
          justifyContent="space-around"
          alignItems="center"
          maxW="md" 
          mx="auto"
        >
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <chakra.button
                key={item.path}
                display="flex"
                flexDirection="column"
                alignItems="center"
                gap="1"
                py="2"
                px="3"
                color={isActive ? "brand.solid" : "gray.500"}
                bg="transparent"
                border="none"
                cursor="pointer"
                transition="all 0.2s"
                _hover={{
                  color: "brand.solid",
                  transform: "translateY(-1px)"
                }}
                onClick={() => navigate(item.path)}
                aria-current={isActive ? "page" : undefined}
                aria-label={`导航到${item.label}页面`}
              >
                <Icon size={20} />
                <chakra.span 
                  fontSize="xs" 
                  fontWeight={isActive ? "600" : "400"}
                >
                  {item.label}
                </chakra.span>
              </chakra.button>
            );
          })}
        </chakra.div>
      </chakra.nav>
    </chakra.div>
  );
};

export { AppLayout };