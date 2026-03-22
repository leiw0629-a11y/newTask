/** @type {typeof window.appData} */

logicSettings.base = {
	
	get els() {
        return {
            teacherPass: document.getElementById('teacherPass'),
            studentPass: document.getElementById('studentPass'),
            maxMakeupDays: document.getElementById('maxMakeupDays'),
            maxUndoDays: document.getElementById('maxUndoDays'),
            btnSaveBaseSet: document.getElementById('btnSaveBaseSet')
        };
    },
	
	/**
		挂载事件函数
	*/
    bindEvents() {
		// 挂载保存设置函数
		const { btnSaveBaseSet } = this.els;
        if (btnSaveBaseSet) {
            btnSaveBaseSet.addEventListener('click', () => {
                this.saveConfig();
            });
        }
    },
	
	/**
		填充安全规则
	*/
	renderConfig() {
		const { teacherPass, studentPass, maxMakeupDays, maxUndoDays } = logicSettings.base.els;
		teacherPass.value = appData.defaultConfig.teacherPass;
		studentPass.value = appData.defaultConfig.studentPass;
		maxMakeupDays.value = appData.defaultConfig.maxMakeupDays;
		maxUndoDays.value = appData.defaultConfig.maxUndoDays;
	},
	
	/**
		保存安全规则
	*/
	saveConfig() {
		const { teacherPass, studentPass, maxMakeupDays, maxUndoDays } = logicSettings.base.els;
		
		if (!teacherPass || !studentPass || !maxMakeupDays || !maxUndoDays) return;
		
		if (!teacherPass.value || !studentPass.value) {
            alert('密码不能为空！');
            return;
        }
		if(!maxMakeupDays.value || !maxUndoDays.value) {
			alert('期限不能为空');
		}
		appData.defaultConfig.teacherPass = teacherPass.value;
		appData.defaultConfig.studentPass = studentPass.value;
		appData.defaultConfig.maxMakeupDays = maxMakeupDays.value;
		appData.defaultConfig.maxUndoDays = maxUndoDays.value;
		logicUtils.showToastHTML(`
				<div class="cm-toast-title">基础配置设置成功</div>
			`);
		logicUtils.saveData();
	}
};