import type { ProjectDetailBlock } from '../projectDetailTypes'

export const workflowEditorDetail: ProjectDetailBlock = {
  tags: ['从 0 到 1', '任务编排', '复杂交互'],
  paragraphs: [],
  gallery: [],
  sections: [
    {
      id: 'context',
      legacyIds: ['users-and-scope', 'design-principles'],
      title: '项目背景',
      paragraphs: ['面向数据开发者，从 0 到 1 搭建 OceanBase AP（分析型）数据库的任务流编辑器，编排数据迁移、清洗与加工任务，产出报表所需数据。'],
      table: {
        columns: ['我的职责', '产品阶段', '设计目标'],
        rows: [
          {
            id: 'workflow-background-summary',
            cells: [
              '负责画布、节点与连线交互\n通过竞品研究确定首版方案',
              '从 0 到 1 搭建\n基础能力已上线',
              '满足基础任务编排场景\n为开发者提供灵活的交互体验'
            ]
          }
        ]
      },
      images: []
    },
    {
      id: 'why-workflow-editor',
      legacyIds: ['task-scenario', 'task-scenario-workflow-overview-title'],
      title: '为什么是任务流编辑器',
      paragraphs: [
        '制作经营报表，需要将订单与商品数据迁入数据库，再经过清洗、关联和汇总。任务流编辑器将各任务及执行依赖可视化，支持参数配置，并通过定时执行减少重复操作。'
      ],
      subsections: [
        {
          id: 'workflow-overview',
          title: '任务流全貌',
          hideTitle: true,
          paragraphs: [],
          screenshotPlaceholder: '任务流编辑器全貌：展示多个任务节点、执行先后依赖与画布操作区；使用实际界面，示例任务需标注为模拟数据。'
        }
      ],
      images: []
    },
    {
      id: 'core-problems',
      title: '核心设计问题',
      paragraphs: ['从创建任务、配置参数到编排与执行，设计重点是让节点关系清晰、操作对象明确、异常容易定位。'],
      table: {
        columns: ['设计问题', '关注点'],
        rows: [
          {
            id: 'organize',
            cells: ['节点如何组织', '既允许自由编排\n又让执行顺序更清晰']
          },
          {
            id: 'configure',
            cells: ['操作如何明确', '用户需要知道正在\n配置哪个节点或流程']
          },
          {
            id: 'inspect',
            cells: ['执行如何查看', '明确不同节点的状态\n快速查看异常节点']
          }
        ]
      },
      images: []
    },
    {
      id: 'design-improvements',
      legacyIds: ['canvas', 'layout', 'canvas-navigation', 'canvas-navigation-canvas-title'],
      title: '节点如何组织',
      paragraphs: ['自由编排容易让节点分散，固定位置又会限制调整。采用自由布局与自动整理，兼顾编辑灵活性和流程可读性。'],
      images: [],
      subsections: [
        {
          id: 'layout',
          title: '布局方式',
          paragraphs: ['节点位置用于组织画布，连线表达执行依赖。自由布局支持局部调整，自动布局帮助整理整体结构。'],
          images: [],
          table: {
            columns: ['布局方式', '说明与取舍'],
            rows: [
              {
                id: 'free',
                cells: ['自由布局', '节点可自由放置，便于调整局部结构，但需要整理画布。'],
                illustration: {
                  src: '/images/workflow-layout/free.svg',
                  caption: '自由布局：按原稿重绘的布局示意',
                  hideCaption: true
                },
                decision: 'selected'
              },
              {
                id: 'automatic',
                cells: ['自动布局', '补充自动布局，按任务依赖整理分散节点，让流程更易读。'],
                illustration: {
                  src: '/images/workflow-layout/automatic.svg',
                  caption: '自动布局：按原稿重绘的布局示意',
                  hideCaption: true
                },
                decision: 'selected'
              },
              {
                id: 'grid',
                cells: ['网格布局', '网格对齐更整齐，但会约束节点位置。'],
                illustration: {
                  src: '/images/workflow-layout/grid.svg',
                  caption: '网格布局：按原稿重绘的布局示意',
                  hideCaption: true
                },
                decision: 'excluded'
              },
              {
                id: 'fixed',
                cells: ['固定布局', '位置统一，但难以灵活表达多样的任务关系。'],
                illustration: {
                  src: '/images/workflow-layout/fixed.svg',
                  caption: '固定布局：按原稿重绘的布局示意',
                  hideCaption: true
                },
                decision: 'excluded'
              }
            ],
            mergeDescriptions: true
          }
        },
        {
          id: 'canvas',
          title: '画布操作',
          paragraphs: ['缩小查看整体依赖，放大编辑局部节点；提供按钮、滚轮、触控板和快捷键，适配不同操作习惯。'],
          images: [],
          table: {
            columns: ['操作方式', '说明'],
            rows: [
              {
                id: 'buttons',
                cells: ['放大缩小按钮', '点击加减按钮，按固定步长放大或缩小画布。'],
                illustration: {
                  src: '/images/workflow-editor-design-article.png',
                  caption: '放大缩小按钮示意',
                  hideCaption: true,
                  sourceRegion: {
                    x: 452,
                    y: 2496,
                    width: 175,
                    height: 65,
                    sourceWidth: 892,
                    sourceHeight: 6000
                  }
                }
              },
              {
                id: 'wheel',
                cells: ['滚轮滑动', '滚动鼠标滚轮缩放画布，与画布平移操作区分。'],
                illustration: {
                  src: '/images/workflow-editor-design-article.png',
                  caption: '滚轮滑动示意',
                  hideCaption: true,
                  sourceRegion: {
                    x: 452,
                    y: 2575,
                    width: 175,
                    height: 65,
                    sourceWidth: 892,
                    sourceHeight: 6000
                  }
                }
              },
              {
                id: 'trackpad',
                cells: ['触控板双指', '双指捏合或张开，缩放画布，延续熟悉的触控手势。'],
                illustration: {
                  src: '/images/workflow-editor-design-article.png',
                  caption: '触控板双指示意',
                  hideCaption: true,
                  sourceRegion: {
                    x: 452,
                    y: 2654,
                    width: 175,
                    height: 65,
                    sourceWidth: 892,
                    sourceHeight: 6000
                  }
                }
              },
              {
                id: 'shortcuts',
                cells: ['快捷键', '通过组合键缩放画布，加入 Shift 以区别于浏览器缩放。'],
                illustration: {
                  src: '/images/workflow-editor-design-article.png',
                  caption: '快捷键示意',
                  hideCaption: true,
                  sourceRegion: {
                    x: 452,
                    y: 2733,
                    width: 175,
                    height: 65,
                    sourceWidth: 892,
                    sourceHeight: 6000
                  }
                }
              }
            ],
            mergeDescriptions: true
          }
        }
      ]
    },
    {
      id: 'configuration-and-status',
      title: '操作如何明确',
      paragraphs: ['节点参数决定任务做什么，连线决定执行先后。分别突出选中的节点与连线，让用户明确正在修改的对象。'],
      subsections: [
        {
          id: 'task-configuration',
          title: '节点配置',
          paragraphs: ['默认展示摘要，悬停提示操作位置，选中后高亮节点并展示对应参数。'],
          table: {
            columns: ['节点状态', '反馈规则'],
            rows: [
              {
                id: 'default',
                cells: ['默认', '保留任务名称与配置摘要，便于浏览流程']
              },
              {
                id: 'hover',
                cells: ['悬停', '突出当前节点，显示上下连接点']
              },
              {
                id: 'selected',
                cells: ['选中', '高亮节点，侧边展示参数详情']
              }
            ]
          }
        },
        {
          id: 'nodes-and-connections',
          title: '连线操作',
          paragraphs: ['通过拖拽、吸附、选中与重连反馈，明确连接目标和正在调整的依赖。'],
          images: [],
          table: {
            columns: ['交互状态', '反馈规则'],
            rows: [
              {
                id: 'drag',
                cells: ['拖拽', '拖拽过程中显示连接虚线，反馈当前连接方向。'],
                illustration: {
                  src: '/images/workflow-editor-design-article.png',
                  caption: '拖拽示意',
                  hideCaption: true,
                  sourceRegion: {
                    x: 343,
                    y: 4846,
                    width: 236,
                    height: 71,
                    sourceWidth: 892,
                    sourceHeight: 6000
                  }
                }
              },
              {
                id: 'snap',
                cells: ['吸附', '靠近上游或下游的连接桩时吸附，提示可连接目标。'],
                illustration: {
                  src: '/images/workflow-editor-design-article.png',
                  caption: '吸附示意',
                  hideCaption: true,
                  sourceRegion: {
                    x: 343,
                    y: 4942,
                    width: 236,
                    height: 94,
                    sourceWidth: 892,
                    sourceHeight: 6000
                  }
                }
              },
              {
                id: 'line-selected',
                cells: ['连接线选中态', '连接线突出显示，明确当前操作对象。'],
                illustration: {
                  src: '/images/workflow-editor-design-article.png',
                  caption: '连接线选中态示意',
                  hideCaption: true,
                  sourceRegion: {
                    x: 343,
                    y: 5061,
                    width: 236,
                    height: 82,
                    sourceWidth: 892,
                    sourceHeight: 6000
                  }
                }
              },
              {
                id: 'reconnect',
                cells: ['重新连接', '拖拽连接桩调整已有关系，过程中连接线变为虚线。'],
                illustration: {
                  src: '/images/workflow-editor-design-article.png',
                  caption: '重新连接示意',
                  hideCaption: true,
                  sourceRegion: {
                    x: 343,
                    y: 5257,
                    width: 236,
                    height: 82,
                    sourceWidth: 892,
                    sourceHeight: 6000
                  }
                }
              }
            ],
            mergeDescriptions: true
          }
        }
      ],
      images: [],
      legacyIds: ['nodes-and-connections', 'design-improvements-nodes-and-connections-title']
    },
    {
      id: 'execution-status',
      legacyIds: [
        'configuration-and-status-task-status-title',
        'delivery-and-next',
        'design-notes',
        'execution-status-failed-task-title'
      ],
      title: '执行如何查看',
      paragraphs: ['先从流程中识别异常节点，再查看任务详情，将排查范围收敛到具体任务。'],
      subsections: [
        {
          id: 'task-status',
          title: '执行状态',
          paragraphs: [
            '用加载图标表示执行中，用红色警示突出失败，区分运行状态与编辑选中态。',
            [
              {
                text: '•　'
              },
              {
                text: '异常定位：',
                bold: true
              },
              {
                text: '选中失败节点，查看错误原因与输入信息。'
              }
            ]
          ],
          table: {
            columns: ['执行状态'],
            rows: [
              {
                id: 'pending',
                cells: ['待执行']
              },
              {
                id: 'running',
                cells: ['执行中']
              },
              {
                id: 'completed',
                cells: ['已完成']
              },
              {
                id: 'failed',
                cells: ['失败']
              }
            ]
          }
        }
      ],
      images: []
    }
  ]
}
