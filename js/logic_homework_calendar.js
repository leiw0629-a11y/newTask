window.logicHwcal = {
    state: {
        currentClass: null, 
        currentMonth: null,  
        currentSelectedDate: null,
        previousSelectedDate: null // 用于批量模式退出时恢复
    },

    get els() {
        return {
            hwcalMonthDropdown : document.getElementById('hwcal_month_dropdown'),
            hwcalMonthText : document.getElementById('hwcal_month_text'), 
            hwCLassList : document.getElementById('hwCLassList'), 
            hwcalClsTitle : document.getElementById('hwcalClsTitle'), 
            hwcalBatchBtn : document.getElementById('hwcal_batch_btn'), 
            hwcalCalendarGrid : document.getElementById('hwcalCalendarGrid'), 
            freeDayBtn : document.getElementById('freeDayBtn'), 
            taskDayBtn : document.getElementById('taskDayBtn'), 
            hwcalBtnSave : document.getElementById('hwcalBtnSave'),
            hwcalWrapper : document.getElementById("hwcal_wrapper"),
            hwcalBatchExit : document.getElementById("hwcal_batch_exit"),
            hwcalBatchToolbar : document.getElementById("hwcal_batch_toolbar"),
            hwcalMonthTrigger : document.getElementById('hwcal_month_trigger'),
            subjectScrollArea : document.getElementById('subjectScrollArea'),
            hwcalBatchCount : document.getElementById("hwcal_batch_count"),
            hwcalCurrentDate : document.getElementById('hwcalCurrentDate'),
            hwcalSettingBody : document.getElementById('hwcalSettingBody')
        };
    },

    init() {
        if (appData.container && window.AppTemplates && window.AppTemplates.homeworkCalendar) {
            appData.container.innerHTML = window.AppTemplates.homeworkCalendar;
            console.log("✅ 作业日历模板渲染成功！");
        } else {
            console.error("❌ 作业日历渲染失败：未找到容器或模板！");
            return;
        }

        // 空状态拦截
        if (!appData.classes || appData.classes.length === 0) {
            this.renderEmptyState();
            return; 
        }

        // 初始化状态 (调用左侧模块的方法计算)
        this.state.currentClass = appData.classes[0].className; 
        this.state.currentMonth = logicHwcal.left.calcInitialMonth();      

        // 调度各个模块进行渲染与绑定
        logicHwcal.left.renderClassList();
        logicHwcal.left.renderMonthDropdown();
        logicHwcal.center.renderCalendarGrid(); 
        logicHwcal.right.renderSettingsPanel(null); 
        
        logicHwcal.center.initBatchMode();
        logicHwcal.center.bindBatchUpdateBtn();
        logicHwcal.right.initSettingsEvents();
        logicHwcal.left.bindMonthTriggerEvents();
    },

    renderEmptyState() {
        const cfg = EmptyStates.configs.noClassHwcal || EmptyStates.configs._default;
        const { hwcalMonthText, hwCLassList, hwcalClsTitle, hwcalBatchBtn, hwcalCalendarGrid, hwcalCurrentDate, hwcalSettingBody } = this.els;
       
        // 左侧保持原样
        const emptyText = "暂未设置班级";
        if (hwcalMonthText) hwcalMonthText.innerText = emptyText;
        if (hwCLassList) hwCLassList.innerHTML = `<div class="common_class_item" style="opacity:0.5;">${emptyText}</div>`;
        if (hwcalClsTitle) hwcalClsTitle.innerText = emptyText;
    
        if (hwcalBatchBtn) hwcalBatchBtn.style.display = 'none';
        if (hwcalCurrentDate) hwcalCurrentDate.innerText = emptyText;
    
        // 中央区域：用 EmptyStates 卡片
        if (hwcalCalendarGrid) {
            hwcalCalendarGrid.style.cssText = 'flex:1;display:flex;flex-direction:column;grid-column:1/-1;';
            hwcalCalendarGrid.innerHTML = EmptyStates.renderCard(cfg);
        }
    
        // 右侧区域：用 EmptyStates 卡片（显示更多内容）
        if (hwcalSettingBody) {
            hwcalSettingBody.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;';
            hwcalSettingBody.innerHTML = EmptyStates.renderCard(cfg);
        }
    }
};

// 全局监听器依然放在这里
document.addEventListener('click', function(e) {
    const { hwcalMonthDropdown, hwcalMonthTrigger } = logicHwcal.els;
    if (hwcalMonthDropdown && hwcalMonthDropdown.classList.contains('show')) {
        if (!hwcalMonthDropdown.contains(e.target) && hwcalMonthTrigger && !hwcalMonthTrigger.contains(e.target)) {
            hwcalMonthDropdown.classList.remove('show');
        }
    }
});