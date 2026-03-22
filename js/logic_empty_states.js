/**
 * 通用空状态 / 提示语 模块
 * 提供各页面统一的「高颜值」空状态渲染，避免重复写长 HTML
 */
window.EmptyStates = {
    /** 高亮文本的样式包装（如：选择班级、切换日期） */
    hl(text, type = 'orange') {
        const bg = type === 'orange' ? '#FFF0E5' : '#F1E4D9';
        const color = type === 'orange' ? '#E65100' : 'var(--text-main)';
        return `<span style="background:${bg};padding:2px 6px;border-radius:4px;color:${color}">${text}</span>`;
    },

    /**
     * 渲染居中空状态卡片 HTML
     * @param {Object} opts - { icon, title, descHtml, bottomText, bottomAccent }
     * @param {boolean} opts.bottomAccent - true 用橙色强调框，false 用中性灰框
     */
    renderCard(opts) {
        const { icon, title, descHtml, bottomText, bottomAccent = false } = opts;
        const bottomStyle = bottomAccent
            ? 'color:#E65100;background:#FFF5E6;'
            : 'color:var(--text-main);background:#FFFBF7;';
        return `
            <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:100px;text-align:center;line-height:1.8;">
                <div style="font-size:48px;margin-bottom:16px;line-height:1;">${icon}</div>
                <div style="color:var(--text-main);font-size:16px;font-weight:900;">${title}</div>
                <div style="color:var(--text-sub);font-size:13px;font-weight:bold;margin-top:12px;margin-bottom:24px;">${descHtml}</div>
                <div style="${bottomStyle}font-size:14px;font-weight:800;border:1px dashed #F1DED2;padding:10px 20px;border-radius:12px;">${bottomText}</div>
            </div>
        `;
    },

    /** 侧边栏空状态（简短文案） */
    renderSidebar(msg) {
        return `<div style="text-align:center;padding-top:30px;color:var(--text-sub);font-size:13px;font-weight:bold;">${msg}</div>`;
    },

    /**
     * 预定义配置 key，供各页面快速调用
     * 用法：EmptyStates.renderCard(EmptyStates.configs.noClass)
     */
    configs: {
        noClass: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在系统中 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">选择或创建班级</span><br>✨ 拥有班级后，才能进行后续的作业操作哦',
            bottomText: '设置好班级后，即可在此提交和管理作业',
            bottomAccent: false
        },
        noClassLate: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在上方 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">选择班级</span>',
            bottomText: '选择班级后，即可查看需要补交的学生名单',
            bottomAccent: false,
            sidebarMsg: '暂无班级'
        },
        noHomeworkToday: {
            icon: '📭',
            title: '今日没有设置作业',
            descHtml: '✨ 当前日期下暂无需要提交的作业<br>✨ 您可以 <span style="background:#F1E4D9;padding:2px 6px;border-radius:4px;color:var(--text-main)">切换日期</span> 查看，或前往发布新作业',
            bottomText: '去发布作业后，再来这里完成录入吧',
            bottomAccent: false
        },
        noHomework: {
            icon: '📭',
            title: '暂无作业记录',
            descHtml: '✨ 该班级目前还没有布置过任何作业',
            bottomText: '去发布新作业后，再来这里查看吧',
            bottomAccent: false,
            sidebarMsg: '暂无记录'
        },
        allSubmitted: {
            icon: '🎉',
            title: '全班作业均已交齐',
            descHtml: '✨ 太棒了！当前班级没有需要补交的作业记录',
            bottomText: '老师辛苦了，去喝杯咖啡休息一下吧 ☕',
            bottomAccent: true,
            sidebarMsg: '无补交人员'
        },
        allDone: {
            icon: '🎉',
            title: '全部录入完成',
            descHtml: '✨ 太棒了！当前任务的作业已全部处理完毕<br>✨ 如有遗漏或学生后续提交，请单独处理',
            bottomText: '今日已录入，补交请去【补交窗口】',
            bottomAccent: true
        },
        /** 补交页：全班都交齐了（无缺交名单） */
        noMissing: {
            icon: '🎉',
            title: '全班作业均已交齐',
            descHtml: '✨ 太棒了！全班作业都交齐了，没有需要补交的记录',
            bottomText: '老师辛苦了，去喝杯咖啡休息一下吧 ☕',
            bottomAccent: true,
            sidebarMsg: '无补交人员'
        },
        /** 撤销页：暂无班级 */
        noClassUndo: {
            icon: '🏫',
            title: '暂无班级',
            descHtml: '✨ 请先在系统中 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">创建班级</span>',
            bottomText: '建立班级后，即可在此撤销作业记录',
            bottomAccent: false
        },
        /** 撤销页：近期无作业布置，无可撤销数据 */
        noUndoData: {
            icon: '📭',
            title: '近期无作业布置记录',
            descHtml: '✨ 当前没有可撤销的作业数据',
            bottomText: '去发布并录入作业后，再来这里操作吧',
            bottomAccent: false
        },
        /** 撤销页：当日无已提交的作业记录 */
        noSubmissionsToday: {
            icon: '📋',
            title: '当日无已提交的作业记录',
            descHtml: '✨ 当前日期下还没有学生提交作业<br>✨ 您可以 <span style="background:#F1E4D9;padding:2px 6px;border-radius:4px;color:var(--text-main)">切换日期</span> 查看其他天',
            bottomText: '录入作业后，再来这里撤销吧',
            bottomAccent: false
        },
        /** 撤销页：切换班级后，该班近期无作业 */
        noClassUndoRecent: {
            icon: '📭',
            title: '该班级近期无作业记录',
            descHtml: '✨ 所选班级暂无布置或提交的作业',
            bottomText: '切换其他班级或发布新作业后再试',
            bottomAccent: false
        },
        /** 撤销日志页：暂无班级 */
        noClassUndoLog: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在系统中 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">创建班级</span><br>✨ 暂无班级数据',
            bottomText: '建立班级后，即可在此查看撤销日志',
            bottomAccent: false,
            sidebarMsg: '暂未设置班级'
        },
        /** 订正页：暂无班级 */
        noClassCorrect: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在系统中 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">创建班级</span><br>✨ 暂无班级数据',
            bottomText: '建立班级后，即可在此批改作业',
            bottomAccent: false
        },
        /** 订正页：当日无待批改的作业记录 */
        noCorrectTaskToday: {
            icon: '✏️',
            title: '当日无待批改的作业记录',
            descHtml: '✨ 当前日期下暂无已提交待批改的作业<br>✨ 可 <span style="background:#F1E4D9;padding:2px 6px;border-radius:4px;color:var(--text-main)">切换日期</span> 查看',
            bottomText: '学生提交作业后，即可在此批改',
            bottomAccent: false
        },
        /** 订正记录页：暂无班级 */
        noClassCorrectLog: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在系统中 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">创建班级</span><br>✨ 暂无班级数据',
            bottomText: '建立班级后，即可在此查看订正记录',
            bottomAccent: false,
            sidebarMsg: '暂未设置班级'
        },
        /** 订正记录页：当日无订正批改记录 */
        noCorrectLogToday: {
            icon: '📋',
            title: '当日无订正批改记录',
            descHtml: '✨ 当前日期下暂无订正批改记录<br>✨ 可 <span style="background:#F1E4D9;padding:2px 6px;border-radius:4px;color:var(--text-main)">切换日期</span> 或班级查看',
            bottomText: '批改作业后，记录会显示在这里',
            bottomAccent: false
        },
        /** 撤销日志页：无撤销记录 */
        noRevokeLog: {
            icon: '🧾',
            title: '无撤销记录',
            descHtml: '✨ 当前日期下暂无撤销操作记录<br>✨ 可 <span style="background:#F1E4D9;padding:2px 6px;border-radius:4px;color:var(--text-main)">切换日期</span> 或班级查看',
            bottomText: '有撤销操作后，记录会显示在这里',
            bottomAccent: false
        },
        /** 未知/默认空状态 */
        _default: {
            icon: '💡',
            title: '暂无数据',
            descHtml: '✨ 暂无可操作的数据',
            bottomText: '请根据系统提示进行操作',
            bottomAccent: false,
            sidebarMsg: '暂无数据'
        },
        /** 班级管理页：暂无班级 */
        noClassClsManage: {
            icon: '🏫',
            title: '暂无班级',
            descHtml: '✨ 在左侧填写班级名称和学生名单，点击 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">创建班级</span>',
            bottomText: '创建班级后，即可在此管理学生',
            bottomAccent: false,
            sidebarMsg: '暂无班级，请新建'
        },
        /** 作业日历：暂无班级 */
        noClassHwcal: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">班级管理</span> 中创建班级<br>✨ 创建后可在此设置作业日历',
            bottomText: '去班级管理创建班级后，即可在此安排作业',
            bottomAccent: false,
            sidebarMsg: '暂未设置班级'
        },
        /** 奖励设置页：暂无班级 */
        noClassReward: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">班级管理</span> 中创建班级<br>✨ 创建后可在此设置奖励规则',
            bottomText: '建立班级后，即可在此配置连续奖励和累计奖励',
            bottomAccent: false
        },
        /** 奖励记录页：暂无班级 */
        noClassRewardLog: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">班级管理</span> 中创建班级<br>✨ 创建后可在此查看奖励记录',
            bottomText: '建立班级并设置奖励后，记录会显示在这里',
            bottomAccent: false
        },
        /** 报表页：暂无班级 */
        noClassChat: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">班级管理</span> 中创建班级<br>✨ 创建后可在此查看数据报表',
            bottomText: '建立班级后，即可在此查看缺勤热点图和完成度趋势',
            bottomAccent: false,
            sidebarMsg: '请新建班级'
        },
        noClassStuList: {
            icon: '🏫',
            title: '暂未设置班级',
            descHtml: '✨ 请先在 <span style="background:#FFF0E5;padding:2px 6px;border-radius:4px;color:#E65100">班级管理</span> 中创建班级<br>✨ 创建班级并添加学生后，即可在此查看作业录入总览',
            bottomText: '建立班级后，即可在此查看各学生作业完成情况',
            bottomAccent: false,
            sidebarMsg: '请新建班级'
        },
        noData: {
            icon: '📭',
            title: '暂无作业记录',
            descHtml: '✨ 该班级在所选时间内暂无作业记录<br>✨ 可尝试 <span style="background:#F1E4D9;padding:2px 6px;border-radius:4px;color:var(--text-main)">切换时间范围</span> 或 <span style="background:#F1E4D9;padding:2px 6px;border-radius:4px;color:var(--text-main)">发布新作业</span>',
            bottomText: '发布作业后，数据将显示在这里',
            bottomAccent: false
        }
    },

    /** 按 key 渲染卡片 HTML，key 为 configs 的键名 */
    renderByKey(key) {
        const cfg = this.configs[key] || this.configs._default;
        return this.renderCard(cfg);
    }
};
