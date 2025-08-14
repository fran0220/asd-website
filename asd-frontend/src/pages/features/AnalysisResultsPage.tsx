import { useEffect } from "react";
import { chakra, Button, Text, Alert } from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAnalysisResultsStore } from "@/stores/analysisResultsStore";
import { AnalysisResultsFilters } from "@/components/features/AnalysisResultsFilters";
import { AnalysisResultsGrid } from "@/components/features/AnalysisResultsGrid";
import { AnalysisResultsLoading } from "@/components/features/AnalysisResultsLoading";
import { AnalysisResultsHeader } from "@/components/features/AnalysisResultsHeader";
import { AnalysisResultsSummary } from "@/components/features/AnalysisResultsSummary";

interface AnalysisResultsPageProps extends HTMLChakraProps<"div"> {}

const AnalysisResultsPage: FC<AnalysisResultsPageProps> = (props) => {
  const { ...rest } = props;
  const navigate = useNavigate();

  // Store state
  const {
    results,
    total,
    isLoading,
    error,
    filters,
    summary,
    setFilters,
    loadResults,
    refreshResults,
    clearError,
  } = useAnalysisResultsStore();

  // Load results on component mount and filter changes
  useEffect(() => {
    loadResults();
  }, [filters.searchQuery, filters.typeFilter, filters.childFilter, filters.riskFilter]);

  const handleBack = () => {
    navigate("/app/features");
  };

  if (isLoading) {
    return <AnalysisResultsLoading onBack={handleBack} {...rest} />;
  }

  return (
    <chakra.div 
      display="flex"
      flexDirection="column"
      minH="100vh"
      p="8"
      {...rest}
    >
      <AnalysisResultsHeader onBack={handleBack} />
      
      <AnalysisResultsFilters 
        filters={filters}
        results={results}
        onFiltersChange={setFilters}
      />

      {error && (
        <Alert.Root variant="destructive" mb="6">
          <Alert.Content>
            <Alert.Title>加载失败</Alert.Title>
            <Alert.Description>{error}</Alert.Description>
          </Alert.Content>
        </Alert.Root>
      )}

      <AnalysisResultsGrid 
        results={results}
        total={total}
        isLoading={isLoading}
        filters={filters}
      />

      <AnalysisResultsSummary summary={summary} />
    </chakra.div>
  );
};

export { AnalysisResultsPage };