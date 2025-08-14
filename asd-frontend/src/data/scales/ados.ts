import type { Scale } from './types';

export const adosScale: Scale = {
  metadata: {
    id: 'ados',
    name: 'ADOS量表',
    fullName: '孤独症诊断观察量表 (Autism Diagnostic Observation Schedule)',
    description: '通过结构化观察和互动评估孤独症谱系障碍的金标准工具。',
    ageRange: '12个月以上',
    duration: '30-45分钟',
    version: '2.0',
    author: 'Catherine Lord',
    purpose: '孤独症谱系障碍的标准化诊断观察工具'
  },
  questions: [
    {
      id: 'ados_01',
      text: '社交互动-眼神接触',
      description: '评估在互动过程中眼神接触的频率和质量',
      options: [
        { value: 0, label: '适当', description: '眼神接触正常，能够维持适当的目光交流' },
        { value: 1, label: '轻微异常', description: '偶有回避眼神接触或目光交流略显不自然' },
        { value: 2, label: '明显异常', description: '经常回避眼神接触或目光交流明显不当' },
        { value: 3, label: '严重异常', description: '几乎完全回避眼神接触' }
      ],
      required: true
    },
    {
      id: 'ados_02',
      text: '社交互动-共同注意',
      description: '评估分享兴趣和注意力的能力',
      options: [
        { value: 0, label: '适当', description: '能够分享注意力，指示和跟随他人注意方向' },
        { value: 1, label: '轻微异常', description: '共同注意略有困难，需要提示' },
        { value: 2, label: '明显异常', description: '很少主动分享注意力或跟随他人注意方向' },
        { value: 3, label: '严重异常', description: '缺乏共同注意行为' }
      ],
      required: true
    },
    {
      id: 'ados_03',
      text: '交流-言语表达',
      description: '评估言语交流的质量和社会性使用',
      options: [
        { value: 0, label: '适当', description: '言语交流自然流畅，具有社会交往功能' },
        { value: 1, label: '轻微异常', description: '言语交流略有不自然或刻板' },
        { value: 2, label: '明显异常', description: '言语交流明显异常，缺乏社会功能' },
        { value: 3, label: '严重异常', description: '言语交流严重受损或完全缺乏' }
      ],
      required: true
    },
    {
      id: 'ados_04',
      text: '重复行为和刻板兴趣',
      description: '评估重复性行为和固着兴趣的程度',
      options: [
        { value: 0, label: '无或罕见', description: '无明显的重复行为或刻板兴趣' },
        { value: 1, label: '轻度', description: '偶有重复行为，不影响功能' },
        { value: 2, label: '中度', description: '明显的重复行为，轻微影响日常功能' },
        { value: 3, label: '重度', description: '严重的重复行为，显著影响日常功能' }
      ],
      required: true
    }
  ],
  scoringRules: [
    {
      name: '社交互动得分',
      description: 'ADOS社交互动领域得分',
      calculation: (responses: Record<string, number>) => {
        const socialItems = ['ados_01', 'ados_02'];
        return socialItems.reduce((sum, id) => sum + (responses[id] || 0), 0);
      },
      maxScore: 6,
      minScore: 0
    },
    {
      name: '交流得分',
      description: 'ADOS交流领域得分',
      calculation: (responses: Record<string, number>) => {
        return responses['ados_03'] || 0;
      },
      maxScore: 3,
      minScore: 0
    },
    {
      name: '重复行为得分',
      description: 'ADOS重复行为领域得分',
      calculation: (responses: Record<string, number>) => {
        return responses['ados_04'] || 0;
      },
      maxScore: 3,
      minScore: 0
    },
    {
      name: '总分',
      description: 'ADOS总分，所有项目得分之和',
      calculation: (responses: Record<string, number>) => {
        const scores = Object.values(responses);
        return scores.reduce((sum, score) => sum + score, 0);
      },
      maxScore: 12,
      minScore: 0
    }
  ],
  interpretationRanges: [
    {
      minScore: 0,
      maxScore: 6,
      level: '无显著关注',
      description: '不符合孤独症谱系障碍的诊断阈值',
      recommendations: [
        '继续正常发展观察',
        '如有其他担忧可咨询专业人员'
      ]
    },
    {
      minScore: 7,
      maxScore: 9,
      level: '中等关注',
      description: '可能符合孤独症谱系障碍的诊断标准',
      recommendations: [
        '建议进行进一步专业评估',
        '考虑多学科综合评估',
        '监测发展进展'
      ]
    },
    {
      minScore: 10,
      maxScore: 12,
      level: '高度关注',
      description: '很可能符合孤独症谱系障碍的诊断标准',
      recommendations: [
        '强烈建议寻求专业诊断',
        '考虑早期干预服务',
        '制定个性化支持计划',
        '为家庭提供资源和支持'
      ]
    }
  ]
};