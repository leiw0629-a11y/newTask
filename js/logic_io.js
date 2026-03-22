window.logicIO = {

    /** 导出数据为 JSON 文件 */
    exportData() {
        const data = {
            taskLeveltagColors: appData.taskLeveltagColors || [],
            defaultConfig: appData.defaultConfig || {},
            subject: appData.subject || [],
            homeworkTags: appData.homeworkTags || [],
            quickRemarks: appData.quickRemarks || [],
            classes: appData.classes || [],
            students: appData.students || [],
            assignments: appData.assignments || {},
            submissions: appData.submissions || {},
            revokeLog: appData.revokeLog || {},
            redoRecords: appData.redoRecords || {},
            rewardSettings: appData.rewardSettings || {}
        };
        const jsonStr = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `作业冒险岛_导出_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        if (logicUtils?.showToastHTML) {
            logicUtils.showToastHTML('<div class="cm-toast-title">导出成功</div>');
        }
    },

    /** 导入 JSON 文件（测试用，导入后刷新页面） */
    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const data = JSON.parse(ev.target.result);
                    if (!data || typeof data !== 'object') {
                        throw new Error('数据格式无效');
                    }
                    if (!data.students && !data.classes && !data.assignments) {
                        throw new Error('缺失核心字段，可能不是本系统导出的文件');
                    }
                    localStorage.setItem('taskManagerData', JSON.stringify(data));
                    if (logicUtils?.showToastHTML) {
                        logicUtils.showToastHTML('<div class="cm-toast-title">导入成功，正在刷新...</div>');
                    }
                    setTimeout(() => window.location.reload(), 800);
                } catch (err) {
                    console.error('导入失败：', err);
                    if (logicUtils?.showToastHTML) {
                        logicUtils.showToastHTML('<div class="cm-toast-title">导入失败：' + (err.message || '文件格式错误') + '</div>');
                    }
                }
            };
            reader.onerror = () => {
                if (logicUtils?.showToastHTML) {
                    logicUtils.showToastHTML('<div class="cm-toast-title">文件读取失败</div>');
                }
            };
            reader.readAsText(file);
        };
        input.click();
    },
};