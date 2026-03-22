// ==========================================
// 全局数据中心 - 统一管理所有数据
// ==========================================
window.appData = {
	
    // 主容器对象
	container: document.getElementById('workspace_container'),
	
	// 防止事件被重复绑定几十次
	isMacaronEventBound : false,
	
	taskLeveltagColors : [
		{ id: "c-green", value: "tag-green", label: "清新绿" },
		{ id: "c-blue",  value: "tag-blue",  label: "天空蓝" },
		{ id: "c-red",   value: "tag-red",   label: "热情红" },
		{ id: "c-orange",value: "tag-orange",label: "活力橙" },
		{ id: "c-purple",value: "tag-purple",label: "优雅紫" },
		{ id: "c-yellow", value: "tag-yellow", label: "明亮黄" },
		{ id: "c-cyan",   value: "tag-cyan",   label: "湖水青" },
		{ id: "c-gray",   value: "tag-gray",   label: "中性灰" }
    ],
	
	/**
		基础配置
	*/
	defaultConfig : {
		// 权限相关
		studentPass: "123456",      // 学生用密码 (用于普通查询或简单操作)
		teacherPass: "888888",      // 老师用密码 (用于批量录入、修改、删除)
		
		// 时间规则相关
		maxMakeupDays: 3,           // 作业最大补交天数 (例如：超过7天就不让补交了)
		maxUndoDays: 1             // 记录最大撤销天数 (例如：1天前的记录不允许撤销/删除)
	},
	
	/** 科目
	subject: ["语文","英语"]
	*/
	subject:[],
	
	/** 订正标签
	homeworkTags :[
		{ name: '优秀', color: 'tag-green', requireRedo: false , isShow : true},
		{ name: '不及格', color: 'tag-blue', requireRedo: true , isShow : false}
	]
	*/
	homeworkTags : [],
	
	/** 快捷评语
		quickRemarks: [
			{ tag: "书写工整", text: "书写工整，继续保持！"},
			{ tag: "字迹潦草", text: "字迹较潦草，请认真书写！"}
		]
	*/
	quickRemarks : [],
	
	/** 班级
	classes: [
		{ className: "704B" },
		{ className: "703B" }
	] 
	*/
	classes: [], 
	
	/** 学生 注意处理excel直接复制进来的特殊情况
	students: [
		{ className: "704B", studentName: "401陈焯礼" },
		{ className: "704B", studentName: "402陈靖媛" }
	]
	*/
	students: [], 
	
	/**作业布置记录
	assignments: {
		"一年级一班": {
			"2026-03": {
					"2026-03-12": {
						// 0=休息日, 1=作业日
						dayType: 1,
						tasks: [ 
							{subject: "数学",  content: "口算20道",  isBatch: false  }, 
							{subject: "数学",  content: "应用题5道",  isBatch: false  },
							{subject: "语文",  content: "背诵第七课",  isBatch: false  }
						]
					}
					"2026-03-13": {dayType: 0,  tasks: []
				}
			}
		}
	}
	*/
	assignments: {}, 
	
	/**作业提交记录
	    submissions: {
			"一年级一班": {
				"2026-03": {
					"2026-03-12": {
						"张三": [ { subject: "数学", content: "口算20道", submitTime: "2026-03-17 18:30", isLate: true, isGraded: false, remarkTime:"", tag: "",  remark: "" } ],
						"李四": [ { subject: "语文", content: "背诵第七课", submitTime: "2026-03-17 18:30", isLate: true, isGraded: false,remarkTime:"", tag: "", remark: "" } ],
					}
				}
			}
		}
	*/
	submissions: {},
	
	/** 撤销日志
	revokeLog: {
		"一年级一班": 	{
			"2026-03-12": {
				"数学": [ { studentName: "张三",  subject: "语文", content: "口算20道" , submitDate: "2026-03-17 18:30", revokeTime: "2026-03-17 18:30", operator: "-" ,}]
				"语文": [ { studentName: "张三",  subject: "数学", content: "口算20道" , submitDate: "2026-03-17 18:30", revokeTime: "2026-03-17 18:30", operator: "-" }]
			}
		}
	*/
	revokeLog : {},

	/** 作业重做记录 (Redo/Rewrite Records)
		redoRecords: {
			"一年级一班": {
				"2026-03": {
					"2026-03-12": {
						"张三": [ 
							{ 
								subject: "数学", 
								content: "口算20道", 
								tag: "不及格",  // 作业标签
								isRewritten: false,    // 状态：false = 待重做，true = 已完成重做
								acceptDate: ""         // 验收日期：老师确认通过时填入，如 "2026-03-18 10:30"
							} 
						]
					}
				}
			}
		}
	*/
	redoRecords : {},
	/** 奖励设置
	rewardSettings: {
		"一年级一班": {
			// 续签奖励（连续完成）
			streakRewards: [
				{ level: 1, days: 3, displayName: "小奖状", rewardContent: "电子小奖状一张" },
				{ level: 2, days: 7, displayName: "免作业", rewardContent: "免一次语文作业"},
				{ level: 3, days: 15, displayName: "特权卡", rewardContent: "免值日一次" }
			],
			
			// 累计奖励（总共完成）
			totalRewards: [
				{ level: 1, days: 10, displayName: "小文具", rewardContent: "一支铅笔" },
				{ level: 2, days: 20, displayName: "表扬信", rewardContent: "给家长的表扬信" },
				{ level: 3, days: 30, displayName: "小礼物", rewardContent: "小笔记本一本" }
			]
		}
	}*/
	
	rewardSettings : {},
	
	/**防脏判断*/
	isDataDirty : false
	
};
