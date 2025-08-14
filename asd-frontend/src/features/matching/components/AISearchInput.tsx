import { 
  Box, 
  Input, 
  InputGroup,
  InputRightElement,
  IconButton,
  Spinner,
  Button,
  VStack,
  Text,
  Divider,
  Popover,
  PopoverContent,
  PopoverBody
} from "@chakra-ui/react";
import { SearchIcon, TimeIcon } from "react-icons/ai";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useCallback } from "react";
import { useDebounce } from "../../../hooks/useDebounce";

interface AISearchInputProps extends HTMLChakraProps<"div"> {
  onSearch: (query: string) => void;
  isSearching?: boolean;
  placeholder?: string;
  searchHistory?: string[];
  searchSuggestions?: string[];
  onSuggestionSelect?: (suggestion: string) => void;
  onHistorySelect?: (historyItem: string) => void;
}

const AISearchInput: FC<AISearchInputProps> = (props) => {
  const {
    onSearch,
    isSearching = false,
    placeholder = "描述您的需求，AI将为您找到最匹配的专业人员...",
    searchHistory = [],
    searchSuggestions = [],
    onSuggestionSelect,
    onHistorySelect,
    ...rest
  } = props;

  const [inputValue, setInputValue] = useState("");
  const [isShowingSuggestions, setIsShowingSuggestions] = useState(false);
  const debouncedValue = useDebounce(inputValue, 300);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  }, []);

  const handleSubmit = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (inputValue.trim() && !isSearching) {
      onSearch(inputValue.trim());
      setIsShowingSuggestions(false);
    }
  }, [inputValue, isSearching, onSearch]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    setInputValue(suggestion);
    onSuggestionSelect?.(suggestion);
    setIsShowingSuggestions(false);
    onSearch(suggestion);
  }, [onSuggestionSelect, onSearch]);

  const handleHistoryClick = useCallback((historyItem: string) => {
    setInputValue(historyItem);
    onHistorySelect?.(historyItem);
    setIsShowingSuggestions(false);
    onSearch(historyItem);
  }, [onHistorySelect, onSearch]);

  const handleInputFocus = useCallback(() => {
    setIsShowingSuggestions(true);
  }, []);

  const handleInputKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
    if (e.key === 'Escape') {
      setIsShowingSuggestions(false);
    }
  }, [handleSubmit]);

  const hasSuggestionsOrHistory = (searchSuggestions.length > 0 || searchHistory.length > 0);

  return (
    <Box position="relative" w="full" {...rest}>
      <form onSubmit={handleSubmit}>
        <InputGroup size="lg">
          <Input
            value={inputValue}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onKeyDown={handleInputKeyDown}
            placeholder={placeholder}
            bg="white"
            border="2px"
            borderColor="blue.200"
            _focus={{
              borderColor: "blue.500",
              boxShadow: "0 0 0 1px var(--chakra-colors-blue-500)"
            }}
            _hover={{
              borderColor: "blue.300"
            }}
            fontSize="md"
            px={4}
            py={3}
          />
          <InputRightElement h="full">
            {isSearching ? (
              <Spinner size="sm" color="blue.500" />
            ) : (
              <IconButton
                aria-label="AI搜索"
                size="sm"
                colorScheme="blue"
                variant="ghost"
                onClick={handleSubmit}
                disabled={!inputValue.trim()}
              >
                <SearchIcon />
              </IconButton>
            )}
          </InputRightElement>
        </InputGroup>
      </form>

      {/* Search Suggestions and History Popover */}
      {isShowingSuggestions && hasSuggestionsOrHistory && (
        <Popover isOpen placement="bottom-start" closeOnBlur onClose={() => setIsShowingSuggestions(false)}>
          <PopoverContent 
            maxW="full" 
            w={rest.w || "full"}
            mt={2}
            border="1px"
            borderColor="gray.200"
            boxShadow="lg"
          >
            <PopoverBody p={0}>
              <VStack align="stretch" gap={0} maxH="300px" overflowY="auto">
                {/* Search Suggestions */}
                {searchSuggestions.length > 0 && (
                  <>
                    {searchSuggestions.map((suggestion, index) => (
                      <Button
                        key={`suggestion-${index}`}
                        variant="ghost"
                        justifyContent="flex-start"
                        borderRadius="none"
                        px={4}
                        py={3}
                        fontSize="sm"
                        fontWeight="normal"
                        color="gray.700"
                        _hover={{
                          bg: "blue.50",
                          color: "blue.700"
                        }}
                        leftIcon={<SearchIcon />}
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </>
                )}

                {/* Divider between suggestions and history */}
                {searchSuggestions.length > 0 && searchHistory.length > 0 && (
                  <Divider />
                )}

                {/* Search History */}
                {searchHistory.length > 0 && (
                  <>
                    <Text
                      px={4}
                      py={2}
                      fontSize="xs"
                      color="gray.500"
                      fontWeight="semibold"
                      textTransform="uppercase"
                      letterSpacing="wide"
                      bg="gray.50"
                    >
                      搜索历史
                    </Text>
                    {searchHistory.slice(0, 5).map((item, index) => (
                      <Button
                        key={`history-${index}`}
                        variant="ghost"
                        justifyContent="flex-start"
                        borderRadius="none"
                        px={4}
                        py={3}
                        fontSize="sm"
                        fontWeight="normal"
                        color="gray.600"
                        _hover={{
                          bg: "gray.50",
                          color: "gray.800"
                        }}
                        leftIcon={<TimeIcon />}
                        onClick={() => handleHistoryClick(item)}
                      >
                        {item}
                      </Button>
                    ))}
                  </>
                )}
              </VStack>
            </PopoverBody>
          </PopoverContent>
        </Popover>
      )}
    </Box>
  );
};

export { AISearchInput };