import {
  chakra,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  VStack,
  HStack,
  Text,
  Button,
  FormControl,
  FormLabel,
  RadioGroup,
  Radio,
  Select,
  Input,
  Checkbox,
  Divider,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Progress,
  Badge,
  Box
} from "@chakra-ui/react";
import type { HTMLChakraProps } from "@chakra-ui/react";
import type { FC } from "react";
import { useState, useCallback } from "react";
import { FiDownload, FiFile, FiFileText, FiGrid, FiCalendar } from "react-icons/fi";
import { useExportFinancialData } from "../api";

export interface ExportConfiguration {
  format: 'csv' | 'excel' | 'pdf' | 'json';
  dataType: 'payments' | 'earnings' | 'orders' | 'all';
  dateRange: {
    startDate: string;
    endDate: string;
  };
  includeFields: string[];
  groupBy?: 'date' | 'course' | 'status' | 'none';
  includeSummary: boolean;
  includeCharts: boolean; // For PDF export
  customFileName?: string;
}

interface FinancialDataExporterProps extends HTMLChakraProps<"div"> {
  isOpen: boolean;
  onClose: () => void;
  organizationId: string;
  userRole: 'parent' | 'professional';
  availableFields?: { value: string; label: string; category: string }[];
  onExportComplete?: (fileName: string, format: string) => void;
}

const FinancialDataExporter: FC<FinancialDataExporterProps> = (props) => {
  const {
    isOpen,
    onClose,
    organizationId,
    userRole,
    availableFields = [],
    onExportComplete,
    ...rest
  } = props;

  const exportMutation = useExportFinancialData();
  
  const [config, setConfig] = useState<ExportConfiguration>({
    format: 'csv',
    dataType: userRole === 'parent' ? 'payments' : 'earnings',
    dateRange: {
      startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 90 days ago
      endDate: new Date().toISOString().split('T')[0]
    },
    includeFields: [],
    groupBy: 'none',
    includeSummary: true,
    includeCharts: false
  });

  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState<'idle' | 'preparing' | 'generating' | 'complete' | 'error'>('idle');

  // Default field options based on user role
  const getDefaultFields = () => {
    if (userRole === 'parent') {
      return [
        { value: 'orderId', label: '订单ID', category: 'basic' },
        { value: 'courseTitle', label: '课程名称', category: 'basic' },
        { value: 'instructorName', label: '讲师姓名', category: 'basic' },
        { value: 'amount', label: '支付金额', category: 'financial' },
        { value: 'paymentMethod', label: '支付方式', category: 'financial' },
        { value: 'status', label: '支付状态', category: 'basic' },
        { value: 'paidAt', label: '支付时间', category: 'basic' },
        { value: 'transactionId', label: '交易号', category: 'financial' }
      ];
    } else {
      return [
        { value: 'earningId', label: '收入ID', category: 'basic' },
        { value: 'orderId', label: '订单ID', category: 'basic' },
        { value: 'courseTitle', label: '课程名称', category: 'basic' },
        { value: 'parentName', label: '学员姓名', category: 'basic' },
        { value: 'amount', label: '订单金额', category: 'financial' },
        { value: 'commission', label: '平台抽成', category: 'financial' },
        { value: 'netEarnings', label: '净收入', category: 'financial' },
        { value: 'status', label: '结算状态', category: 'basic' },
        { value: 'earnedAt', label: '收入时间', category: 'basic' },
        { value: 'settlementDate', label: '结算时间', category: 'basic' }
      ];
    }
  };

  const fields = availableFields.length > 0 ? availableFields : getDefaultFields();

  const formatOptions = [
    { value: 'csv', label: 'CSV 文件', description: '适合Excel等表格软件', icon: <FiGrid size="20" /> },
    { value: 'excel', label: 'Excel 文件', description: '包含格式和图表', icon: <FiFile size="20" /> },
    { value: 'pdf', label: 'PDF 报告', description: '包含图表的完整报告', icon: <FiFileText size="20" /> },
    { value: 'json', label: 'JSON 数据', description: '程序化处理用', icon: <FiFile size="20" /> }
  ];

  const dataTypeOptions = userRole === 'parent' 
    ? [
        { value: 'payments', label: '支付记录' },
        { value: 'orders', label: '订单信息' },
        { value: 'all', label: '全部数据' }
      ]
    : [
        { value: 'earnings', label: '收入记录' },
        { value: 'orders', label: '订单信息' },
        { value: 'all', label: '全部数据' }
      ];

  const handleFieldToggle = useCallback((fieldValue: string, checked: boolean) => {
    setConfig(prev => ({
      ...prev,
      includeFields: checked 
        ? [...prev.includeFields, fieldValue]
        : prev.includeFields.filter(f => f !== fieldValue)
    }));\n  }, []);\n\n  const handleExport = useCallback(async () => {\n    setExportStatus('preparing');\n    setExportProgress(10);\n\n    try {\n      // Validate configuration\n      if (config.includeFields.length === 0) {\n        throw new Error('请至少选择一个导出字段');\n      }\n\n      if (new Date(config.dateRange.startDate) > new Date(config.dateRange.endDate)) {\n        throw new Error('开始日期不能晚于结束日期');\n      }\n\n      setExportStatus('generating');\n      setExportProgress(30);\n\n      // Simulate export process\n      await new Promise(resolve => setTimeout(resolve, 1000));\n      setExportProgress(60);\n\n      // Call export API\n      const exportData = await exportMutation.mutateAsync({\n        organizationId,\n        type: config.dataType as any,\n        filters: {\n          startDate: config.dateRange.startDate,\n          endDate: config.dateRange.endDate,\n          format: config.format,\n          includeFields: config.includeFields,\n          groupBy: config.groupBy,\n          includeSummary: config.includeSummary,\n          includeCharts: config.includeCharts\n        }\n      });\n\n      setExportProgress(100);\n      setExportStatus('complete');\n\n      // Generate filename\n      const timestamp = new Date().toISOString().split('T')[0];\n      const fileName = config.customFileName || \n        `${userRole === 'parent' ? '支付记录' : '收入记录'}_${timestamp}.${config.format}`;\n\n      // Notify completion\n      if (onExportComplete) {\n        onExportComplete(fileName, config.format);\n      }\n\n      // Auto-close after success\n      setTimeout(() => {\n        onClose();\n        resetState();\n      }, 2000);\n\n    } catch (error) {\n      setExportStatus('error');\n      console.error('Export failed:', error);\n    }\n  }, [config, organizationId, exportMutation, userRole, onExportComplete, onClose]);\n\n  const resetState = useCallback(() => {\n    setExportStatus('idle');\n    setExportProgress(0);\n    setConfig(prev => ({\n      ...prev,\n      includeFields: []\n    }));\n  }, []);\n\n  const handleClose = useCallback(() => {\n    if (exportStatus !== 'generating') {\n      resetState();\n      onClose();\n    }\n  }, [exportStatus, resetState, onClose]);\n\n  const getFieldsByCategory = (category: string) => {\n    return fields.filter(field => field.category === category);\n  };\n\n  return (\n    <chakra.div {...rest}>\n      <Modal \n        isOpen={isOpen} \n        onClose={handleClose} \n        size=\"xl\"\n        closeOnOverlayClick={exportStatus !== 'generating'}\n        closeOnEsc={exportStatus !== 'generating'}\n      >\n        <ModalOverlay />\n        <ModalContent maxH=\"90vh\" overflowY=\"auto\">\n          <ModalHeader>\n            <HStack gap=\"2\">\n              <FiDownload size=\"20\" />\n              <Text>导出财务数据</Text>\n            </HStack>\n          </ModalHeader>\n          {exportStatus !== 'generating' && <ModalCloseButton />}\n\n          <ModalBody>\n            <VStack align=\"start\" gap=\"6\" w=\"full\">\n              {/* Export Progress */}\n              {exportStatus !== 'idle' && (\n                <Alert \n                  status={exportStatus === 'error' ? 'error' : \n                          exportStatus === 'complete' ? 'success' : 'info'}\n                  variant=\"subtle\"\n                  rounded=\"md\"\n                >\n                  <AlertIcon />\n                  <VStack align=\"start\" gap=\"2\" flex=\"1\">\n                    <AlertTitle fontSize=\"sm\">\n                      {exportStatus === 'preparing' && '准备导出...'}\n                      {exportStatus === 'generating' && '正在生成文件...'}\n                      {exportStatus === 'complete' && '导出完成!'}\n                      {exportStatus === 'error' && '导出失败'}\n                    </AlertTitle>\n                    {(exportStatus === 'preparing' || exportStatus === 'generating') && (\n                      <Progress \n                        value={exportProgress} \n                        size=\"sm\" \n                        w=\"full\" \n                        colorPalette=\"blue\"\n                        hasStripe\n                        isAnimated\n                      />\n                    )}\n                    {exportStatus === 'complete' && (\n                      <AlertDescription fontSize=\"xs\">\n                        文件已开始下载，窗口将自动关闭\n                      </AlertDescription>\n                    )}\n                  </VStack>\n                </Alert>\n              )}\n\n              {/* Format Selection */}\n              <FormControl>\n                <FormLabel fontSize=\"sm\" fontWeight=\"medium\">导出格式</FormLabel>\n                <RadioGroup \n                  value={config.format} \n                  onChange={(value) => setConfig(prev => ({ ...prev, format: value as any }))}\n                >\n                  <VStack align=\"start\" gap=\"3\">\n                    {formatOptions.map(option => (\n                      <HStack key={option.value} gap=\"3\" w=\"full\">\n                        <Radio value={option.value} />\n                        <Box color=\"gray.600\">\n                          {option.icon}\n                        </Box>\n                        <VStack align=\"start\" gap=\"0\" flex=\"1\">\n                          <Text fontSize=\"sm\" fontWeight=\"medium\">\n                            {option.label}\n                          </Text>\n                          <Text fontSize=\"xs\" color=\"gray.600\">\n                            {option.description}\n                          </Text>\n                        </VStack>\n                      </HStack>\n                    ))}\n                  </VStack>\n                </RadioGroup>\n              </FormControl>\n\n              <Divider />\n\n              {/* Data Type Selection */}\n              <FormControl>\n                <FormLabel fontSize=\"sm\" fontWeight=\"medium\">数据类型</FormLabel>\n                <Select \n                  value={config.dataType}\n                  onChange={(e) => setConfig(prev => ({ ...prev, dataType: e.target.value as any }))}\n                  size=\"sm\"\n                >\n                  {dataTypeOptions.map(option => (\n                    <option key={option.value} value={option.value}>\n                      {option.label}\n                    </option>\n                  ))}\n                </Select>\n              </FormControl>\n\n              {/* Date Range */}\n              <FormControl>\n                <FormLabel fontSize=\"sm\" fontWeight=\"medium\">\n                  <HStack gap=\"2\">\n                    <FiCalendar size=\"16\" />\n                    <Text>日期范围</Text>\n                  </HStack>\n                </FormLabel>\n                <HStack gap=\"3\">\n                  <VStack align=\"start\" gap=\"1\" flex=\"1\">\n                    <Text fontSize=\"xs\" color=\"gray.600\">开始日期</Text>\n                    <Input\n                      type=\"date\"\n                      size=\"sm\"\n                      value={config.dateRange.startDate}\n                      onChange={(e) => setConfig(prev => ({\n                        ...prev,\n                        dateRange: { ...prev.dateRange, startDate: e.target.value }\n                      }))}\n                    />\n                  </VStack>\n                  <VStack align=\"start\" gap=\"1\" flex=\"1\">\n                    <Text fontSize=\"xs\" color=\"gray.600\">结束日期</Text>\n                    <Input\n                      type=\"date\"\n                      size=\"sm\"\n                      value={config.dateRange.endDate}\n                      onChange={(e) => setConfig(prev => ({\n                        ...prev,\n                        dateRange: { ...prev.dateRange, endDate: e.target.value }\n                      }))}\n                    />\n                  </VStack>\n                </HStack>\n              </FormControl>\n\n              <Divider />\n\n              {/* Field Selection */}\n              <FormControl>\n                <FormLabel fontSize=\"sm\" fontWeight=\"medium\">\n                  导出字段\n                  <Badge ml=\"2\" variant=\"subtle\" colorPalette=\"blue\" size=\"xs\">\n                    已选择 {config.includeFields.length} 个\n                  </Badge>\n                </FormLabel>\n                \n                <VStack align=\"start\" gap=\"4\" w=\"full\">\n                  {/* Basic Fields */}\n                  <Box w=\"full\">\n                    <Text fontSize=\"xs\" fontWeight=\"medium\" color=\"gray.600\" mb=\"2\">\n                      基础信息\n                    </Text>\n                    <VStack align=\"start\" gap=\"2\" pl=\"4\">\n                      {getFieldsByCategory('basic').map(field => (\n                        <Checkbox\n                          key={field.value}\n                          size=\"sm\"\n                          isChecked={config.includeFields.includes(field.value)}\n                          onChange={(e) => handleFieldToggle(field.value, e.target.checked)}\n                        >\n                          <Text fontSize=\"sm\">{field.label}</Text>\n                        </Checkbox>\n                      ))}\n                    </VStack>\n                  </Box>\n\n                  {/* Financial Fields */}\n                  <Box w=\"full\">\n                    <Text fontSize=\"xs\" fontWeight=\"medium\" color=\"gray.600\" mb=\"2\">\n                      财务信息\n                    </Text>\n                    <VStack align=\"start\" gap=\"2\" pl=\"4\">\n                      {getFieldsByCategory('financial').map(field => (\n                        <Checkbox\n                          key={field.value}\n                          size=\"sm\"\n                          isChecked={config.includeFields.includes(field.value)}\n                          onChange={(e) => handleFieldToggle(field.value, e.target.checked)}\n                        >\n                          <Text fontSize=\"sm\">{field.label}</Text>\n                        </Checkbox>\n                      ))}\n                    </VStack>\n                  </Box>\n                </VStack>\n              </FormControl>\n\n              <Divider />\n\n              {/* Additional Options */}\n              <VStack align=\"start\" gap=\"3\" w=\"full\">\n                <Text fontSize=\"sm\" fontWeight=\"medium\">其他选项</Text>\n                \n                <FormControl>\n                  <FormLabel fontSize=\"xs\" color=\"gray.600\">数据分组</FormLabel>\n                  <Select \n                    size=\"sm\"\n                    value={config.groupBy}\n                    onChange={(e) => setConfig(prev => ({ ...prev, groupBy: e.target.value as any }))}\n                  >\n                    <option value=\"none\">不分组</option>\n                    <option value=\"date\">按日期分组</option>\n                    <option value=\"course\">按课程分组</option>\n                    <option value=\"status\">按状态分组</option>\n                  </Select>\n                </FormControl>\n\n                <Checkbox\n                  size=\"sm\"\n                  isChecked={config.includeSummary}\n                  onChange={(e) => setConfig(prev => ({ ...prev, includeSummary: e.target.checked }))}\n                >\n                  <Text fontSize=\"sm\">包含汇总统计</Text>\n                </Checkbox>\n\n                {config.format === 'pdf' && (\n                  <Checkbox\n                    size=\"sm\"\n                    isChecked={config.includeCharts}\n                    onChange={(e) => setConfig(prev => ({ ...prev, includeCharts: e.target.checked }))}\n                  >\n                    <Text fontSize=\"sm\">包含图表</Text>\n                  </Checkbox>\n                )}\n\n                <FormControl>\n                  <FormLabel fontSize=\"xs\" color=\"gray.600\">自定义文件名 (可选)</FormLabel>\n                  <Input\n                    size=\"sm\"\n                    placeholder={`${userRole === 'parent' ? '支付记录' : '收入记录'}_${new Date().toISOString().split('T')[0]}`}\n                    value={config.customFileName || ''}\n                    onChange={(e) => setConfig(prev => ({ ...prev, customFileName: e.target.value }))}\n                  />\n                </FormControl>\n              </VStack>\n            </VStack>\n          </ModalBody>\n\n          <ModalFooter>\n            <HStack gap=\"3\">\n              <Button \n                variant=\"ghost\" \n                onClick={handleClose}\n                isDisabled={exportStatus === 'generating'}\n              >\n                取消\n              </Button>\n              <Button \n                colorPalette=\"blue\" \n                onClick={handleExport}\n                isLoading={exportStatus === 'preparing' || exportStatus === 'generating'}\n                loadingText={exportStatus === 'preparing' ? '准备中...' : '生成中...'}\n                leftIcon={exportStatus === 'idle' ? <FiDownload /> : undefined}\n                isDisabled={config.includeFields.length === 0}\n              >\n                {exportStatus === 'complete' ? '导出完成' : '开始导出'}\n              </Button>\n            </HStack>\n          </ModalFooter>\n        </ModalContent>\n      </Modal>\n    </chakra.div>\n  );\n};\n\nexport { FinancialDataExporter };"