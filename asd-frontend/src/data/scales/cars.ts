import type { Scale } from './types';

export const carsScale: Scale = {
  metadata: {
    id: 'cars',
    name: 'CARS量表',
    fullName: '儿童孤独症评定量表 (Childhood Autism Rating Scale)',
    description: '用于评估儿童孤独症症状严重程度的标准化量表，包含15个项目，每项采用1-4分评分。',
    ageRange: '2-6岁',
    duration: '15-20分钟',
    version: '2.0',
    author: 'Eric Schopler',
    purpose: '诊断和评估儿童孤独症症状严重程度'
  },
  questions: [
    {
      id: 'cars_01',
      text: '与人的关系',
      description: '评估儿童与他人建立和维持关系的能力',
      options: [
        { value: 1, label: '正常', description: '与同年龄儿童相比，表现出适当的社会关系' },
        { value: 1.5, label: '轻度异常', description: '轻微的不当行为或回避' },
        { value: 2, label: '中度异常', description: '冷漠，需要大量努力才能获得注意' },
        { value: 2.5, label: '中度偏重异常', description: '明显回避或忽视他人' },
        { value: 3, label: '重度异常', description: '完全无法建立社会关系' },
        { value: 3.5, label: '重度偏极异常', description: '极度孤立和抵制社会接触' },
        { value: 4, label: '极重度异常', description: '完全孤立，对他人毫无反应' }
      ],
      required: true
    },
    {
      id: 'cars_02',
      text: '模仿能力',
      description: '评估儿童模仿动作、声音或行为的能力',
      options: [
        { value: 1, label: '正常', description: '能够适当地模仿声音、言语和动作' },
        { value: 1.5, label: '轻度异常', description: '大部分时候能够模仿，偶有困难' },
        { value: 2, label: '中度异常', description: '有时能模仿，但需要提示或训练' },
        { value: 2.5, label: '中度偏重异常', description: '很少自发性模仿，通常需要强化' },
        { value: 3, label: '重度异常', description: '很少模仿，即使有提示也困难' },
        { value: 3.5, label: '重度偏极异常', description: '极少模仿行为，仅在强化下偶有发生' },
        { value: 4, label: '极重度异常', description: '完全无法模仿' }
      ],
      required: true
    },
    {
      id: 'cars_03',
      text: '情感反应',
      description: '评估儿童对情境的情感反应是否适当',
      options: [
        { value: 1, label: '正常', description: '情感反应与情境和年龄相符' },
        { value: 1.5, label: '轻度异常', description: '情感反应稍有不当或过度' },
        { value: 2, label: '中度异常', description: '明显的情感反应不当' },
        { value: 2.5, label: '中度偏重异常', description: '经常出现不合适的情感反应' },
        { value: 3, label: '重度异常', description: '情感反应很少与情境匹配' },
        { value: 3.5, label: '重度偏极异常', description: '情感表达极度平淡或不当' },
        { value: 4, label: '极重度异常', description: '完全无情感反应或严重不当' }
      ],
      required: true
    },
    {
      id: 'cars_04',
      text: '身体运用',
      description: '评估儿童对自己身体的控制和协调能力',
      options: [
        { value: 1, label: '正常', description: '身体运用与年龄相符' },
        { value: 1.5, label: '轻度异常', description: '轻微的笨拙或协调问题' },
        { value: 2, label: '中度异常', description: '明显的动作协调困难' },
        { value: 2.5, label: '中度偏重异常', description: '动作笨拙，精细动作困难' },
        { value: 3, label: '重度异常', description: '严重的动作协调问题' },
        { value: 3.5, label: '重度偏极异常', description: '极度协调困难，影响日常功能' },
        { value: 4, label: '极重度异常', description: '严重的身体运用障碍' }
      ],
      required: true
    },
    {
      id: 'cars_05',
      text: '对物品的关系',
      description: '评估儿童与物品和玩具的互动方式',
      options: [
        { value: 1, label: '正常', description: '适当使用玩具和物品' },
        { value: 1.5, label: '轻度异常', description: '偶有不当使用物品' },
        { value: 2, label: '中度异常', description: '经常不当使用物品或缺乏兴趣' },
        { value: 2.5, label: '中度偏重异常', description: '很少适当使用物品' },
        { value: 3, label: '重度异常', description: '主要表现为不当使用或回避物品' },
        { value: 3.5, label: '重度偏极异常', description: '极度固执地使用特定物品' },
        { value: 4, label: '极重度异常', description: '完全不当使用物品或完全回避' }
      ],
      required: true
    },
    {
      id: 'cars_06',
      text: '对变化的适应',
      description: '评估儿童对环境变化和常规改变的适应能力',
      options: [
        { value: 1, label: '正常', description: '能够很好地适应变化' },
        { value: 1.5, label: '轻度异常', description: '对变化略有抵抗' },
        { value: 2, label: '中度异常', description: '明显抵抗变化' },
        { value: 2.5, label: '中度偏重异常', description: '强烈抵抗任何变化' },
        { value: 3, label: '重度异常', description: '极度抵抗变化' },
        { value: 3.5, label: '重度偏极异常', description: '无法接受任何变化' },
        { value: 4, label: '极重度异常', description: '完全无法适应变化' }
      ],
      required: true
    },
    {
      id: 'cars_07',
      text: '视觉反应',
      description: '评估儿童的视觉反应和注意力',
      options: [
        { value: 1, label: '正常', description: '视觉反应正常' },
        { value: 1.5, label: '轻度异常', description: '视觉反应略有异常' },
        { value: 2, label: '中度异常', description: '视觉反应明显异常' },
        { value: 2.5, label: '中度偏重异常', description: '视觉反应严重异常' },
        { value: 3, label: '重度异常', description: '视觉反应极度异常' },
        { value: 3.5, label: '重度偏极异常', description: '几乎无视觉反应' },
        { value: 4, label: '极重度异常', description: '完全无视觉反应' }
      ],
      required: true
    },
    {
      id: 'cars_08',
      text: '听觉反应',
      description: '评估儿童对声音和听觉刺激的反应',
      options: [
        { value: 1, label: '正常', description: '听觉反应正常' },
        { value: 1.5, label: '轻度异常', description: '听觉反应略有异常' },
        { value: 2, label: '中度异常', description: '听觉反应明显异常' },
        { value: 2.5, label: '中度偏重异常', description: '听觉反应严重异常' },
        { value: 3, label: '重度异常', description: '听觉反应极度异常' },
        { value: 3.5, label: '重度偏极异常', description: '几乎无听觉反应' },
        { value: 4, label: '极重度异常', description: '完全无听觉反应' }
      ],
      required: true
    },
    {
      id: 'cars_09',
      text: '近距离感觉反应',
      description: '评估对触觉、嗅觉、味觉的反应',
      options: [
        { value: 1, label: '正常', description: '感觉反应正常' },
        { value: 1.5, label: '轻度异常', description: '感觉反应略有异常' },
        { value: 2, label: '中度异常', description: '感觉反应明显异常' },
        { value: 2.5, label: '中度偏重异常', description: '感觉反应严重异常' },
        { value: 3, label: '重度异常', description: '感觉反应极度异常' },
        { value: 3.5, label: '重度偏极异常', description: '几乎无感觉反应' },
        { value: 4, label: '极重度异常', description: '完全无感觉反应' }
      ],
      required: true
    },
    {
      id: 'cars_10',
      text: '恐惧或焦虑反应',
      description: '评估儿童的恐惧和焦虑反应',
      options: [
        { value: 1, label: '正常', description: '恐惧反应适当' },
        { value: 1.5, label: '轻度异常', description: '恐惧反应略有异常' },
        { value: 2, label: '中度异常', description: '恐惧反应明显异常' },
        { value: 2.5, label: '中度偏重异常', description: '恐惧反应严重异常' },
        { value: 3, label: '重度异常', description: '恐惧反应极度异常' },
        { value: 3.5, label: '重度偏极异常', description: '几乎无恐惧反应或过度恐惧' },
        { value: 4, label: '极重度异常', description: '完全无恐惧反应或极度恐惧' }
      ],
      required: true
    },
    {
      id: 'cars_11',
      text: '言语交流',
      description: '评估儿童的言语交流能力',
      options: [
        { value: 1, label: '正常', description: '言语交流正常' },
        { value: 1.5, label: '轻度异常', description: '言语交流略有异常' },
        { value: 2, label: '中度异常', description: '言语交流明显异常' },
        { value: 2.5, label: '中度偏重异常', description: '言语交流严重异常' },
        { value: 3, label: '重度异常', description: '言语交流极度异常' },
        { value: 3.5, label: '重度偏极异常', description: '几乎无言语交流' },
        { value: 4, label: '极重度异常', description: '完全无言语交流' }
      ],
      required: true
    },
    {
      id: 'cars_12',
      text: '非言语交流',
      description: '评估儿童的非言语交流能力',
      options: [
        { value: 1, label: '正常', description: '非言语交流正常' },
        { value: 1.5, label: '轻度异常', description: '非言语交流略有异常' },
        { value: 2, label: '中度异常', description: '非言语交流明显异常' },
        { value: 2.5, label: '中度偏重异常', description: '非言语交流严重异常' },
        { value: 3, label: '重度异常', description: '非言语交流极度异常' },
        { value: 3.5, label: '重度偏极异常', description: '几乎无非言语交流' },
        { value: 4, label: '极重度异常', description: '完全无非言语交流' }
      ],
      required: true
    },
    {
      id: 'cars_13',
      text: '活动水平',
      description: '评估儿童的活动水平和能量',
      options: [
        { value: 1, label: '正常', description: '活动水平适当' },
        { value: 1.5, label: '轻度异常', description: '活动水平略有异常' },
        { value: 2, label: '中度异常', description: '活动水平明显异常' },
        { value: 2.5, label: '中度偏重异常', description: '活动水平严重异常' },
        { value: 3, label: '重度异常', description: '活动水平极度异常' },
        { value: 3.5, label: '重度偏极异常', description: '活动水平几乎无变化' },
        { value: 4, label: '极重度异常', description: '活动水平完全异常' }
      ],
      required: true
    },
    {
      id: 'cars_14',
      text: '智力反应的程度和一致性',
      description: '评估儿童智力功能的表现',
      options: [
        { value: 1, label: '正常', description: '智力反应正常' },
        { value: 1.5, label: '轻度异常', description: '智力反应略有异常' },
        { value: 2, label: '中度异常', description: '智力反应明显异常' },
        { value: 2.5, label: '中度偏重异常', description: '智力反应严重异常' },
        { value: 3, label: '重度异常', description: '智力反应极度异常' },
        { value: 3.5, label: '重度偏极异常', description: '几乎无智力反应' },
        { value: 4, label: '极重度异常', description: '完全无智力反应' }
      ],
      required: true
    },
    {
      id: 'cars_15',
      text: '一般印象',
      description: '对儿童整体表现的综合评估',
      options: [
        { value: 1, label: '正常', description: '整体表现正常' },
        { value: 1.5, label: '轻度异常', description: '整体表现略有异常' },
        { value: 2, label: '中度异常', description: '整体表现明显异常' },
        { value: 2.5, label: '中度偏重异常', description: '整体表现严重异常' },
        { value: 3, label: '重度异常', description: '整体表现极度异常' },
        { value: 3.5, label: '重度偏极异常', description: '整体表现几乎完全异常' },
        { value: 4, label: '极重度异常', description: '整体表现完全异常' }
      ],
      required: true
    }
  ],
  scoringRules: [
    {
      name: '总分',
      description: 'CARS总分，所有项目得分之和',
      calculation: (responses: Record<string, number>) => {
        const scores = Object.values(responses);
        return scores.reduce((sum, score) => sum + score, 0);
      },
      maxScore: 60,
      minScore: 15
    }
  ],
  interpretationRanges: [
    {
      minScore: 15,
      maxScore: 29.5,
      level: '非孤独症',
      description: '不符合孤独症谱系障碍的诊断标准',
      recommendations: [
        '继续正常的发展观察',
        '如有其他发展担忧，可咨询专业人员',
        '保持良好的亲子互动'
      ]
    },
    {
      minScore: 30,
      maxScore: 36.5,
      level: '轻-中度孤独症',
      description: '符合孤独症谱系障碍的轻到中度诊断标准',
      recommendations: [
        '建议寻求专业诊断和评估',
        '考虑早期干预治疗',
        '制定个性化教育计划',
        '加强社交技能训练'
      ]
    },
    {
      minScore: 37,
      maxScore: 60,
      level: '重度孤独症',
      description: '符合孤独症谱系障碍的重度诊断标准',
      recommendations: [
        '立即寻求专业医疗和心理健康服务',
        '制定综合性早期干预计划',
        '考虑应用行为分析(ABA)治疗',
        '为家庭提供支持服务和资源',
        '定期监测和调整治疗方案'
      ]
    }
  ]
};