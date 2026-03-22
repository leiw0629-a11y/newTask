window.logicHwcal.right = {
    
    renderSettingsPanel(dateStr, dayData) {
        logicHwcal.state.currentSelectedDate = dateStr || null; 

        const { freeDayBtn, taskDayBtn, hwcalBtnSave, hwcalSettingBody } = logicHwcal.els;
        const settingTitleDate = document.querySelector('.hwcal_setting_panel .hwcal_current_date');
        const subjectSection = document.querySelector('.hwcal_subject_section');
        const subjectScrollArea = document.querySelector('.hwcal_subject_scroll_area');
        if (hwcalSettingBody) hwcalSettingBody.style.cssText = '';
        if (!dateStr) {
            if (settingTitleDate) settingTitleDate.innerText = "未选日期";
            if (taskDayBtn) taskDayBtn.classList.remove('hwcal_mode_btn_active');
            if (freeDayBtn) freeDayBtn.classList.remove('hwcal_mode_btn_active');
            if (hwcalBtnSave) hwcalBtnSave.style.display = 'none';
            if (subjectScrollArea) subjectScrollArea.style.display = 'block';
            if (subjectSection) {
                subjectSection.innerHTML = `
                    <div style="padding: 40px 20px; text-align: center; color: var(--text-sub); font-size: 14px; font-weight: bold;">
                        👈 请先在左侧日历中选择一个日期
                    </div>`;
            }
            return; 
        }

        if (dateStr === "BATCH_MODE") {
            if (settingTitleDate) settingTitleDate.innerText = "正在批量设置";
            dayData = undefined; 
        } else {
            if (settingTitleDate) settingTitleDate.innerText = dateStr.substring(5);
        }

        if (!appData.subject || appData.subject.length === 0) {
            subjectSection.innerHTML = `<div style="padding: 20px; text-align: center; color: var(--text-sub);">暂未设置科目，请去基础设置里面添加</div>`;
            taskDayBtn.classList.remove('hwcal_mode_btn_active');
            freeDayBtn.classList.remove('hwcal_mode_btn_active');
            if (hwcalBtnSave) hwcalBtnSave.style.display = 'none';
            return;
        } else {
            if (hwcalBtnSave) hwcalBtnSave.style.display = 'block';
        }

        const isRestDay = dayData && dayData.dayType === 0;

        if (isRestDay) {
            freeDayBtn.classList.add('hwcal_mode_btn_active');
            taskDayBtn.classList.remove('hwcal_mode_btn_active');
            subjectScrollArea.style.display = 'none'; 
        } else {
            taskDayBtn.classList.add('hwcal_mode_btn_active');
            freeDayBtn.classList.remove('hwcal_mode_btn_active');
            subjectScrollArea.style.display = 'block'; 
        }

        let subjectHtml = '<div class="hwcal_subject_list">';
        
        // 单日：当前科目 + 当日 tasks 里的科目（含已删除的历史科目）；批量：只显示当前科目
        let subjectsToShow;
        if (dateStr === "BATCH_MODE") {
            subjectsToShow = appData.subject;
        } else {
            const fromDay = dayData?.tasks ? [...new Set(dayData.tasks.map(t => t.subject))] : [];
            subjectsToShow = [...new Set([...appData.subject, ...fromDay])];
        }
        subjectsToShow.forEach(sub => {
            const subTasks = dayData && dayData.tasks ? dayData.tasks.filter(t => t.subject === sub) : [];
            const isActive = subTasks.length > 0; 

            const inputsHtml = [0, 1, 2].map(index => {
                const content = subTasks[index] ? subTasks[index].content : '';
                return `<input class="hwcal_subject_input" type="text" placeholder="作业项${index + 1}" value="${content}">`;
            }).join('');

            subjectHtml += `
                <div class="hwcal_subject_block" data-subject="${sub}">
                    <div class="hwcal_subject_top">
                        <div class="hwcal_subject_name">${sub}</div>
                        <label class="macaron-toggle">
                            <input type="checkbox" class="hwcal_subject_toggle_cb" ${isActive ? 'checked' : ''}>
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="hwcal_subject_inputs" style="display: ${isActive ? 'grid' : 'none'};">
                        ${inputsHtml}
                    </div>
                </div>
            `;
        });
        
        subjectHtml += '</div>';
        subjectSection.innerHTML = subjectHtml;

        const blocks = subjectSection.querySelectorAll('.hwcal_subject_block');
        blocks.forEach(block => {
            const cb = block.querySelector('.hwcal_subject_toggle_cb');
            const inputsDiv = block.querySelector('.hwcal_subject_inputs');
            
            cb.addEventListener('change', (e) => {
                inputsDiv.style.display = e.target.checked ? 'grid' : 'none';
                if (!e.target.checked) {
                    inputsDiv.querySelectorAll('input').forEach(input => input.value = '');
                }
            });
        });
    },

    /* =========================
       渲染批量模式的初始引导状态
    ========================= */
    renderBatchInitState() {
        // 清空当前单日选中状态
        logicHwcal.state.currentSelectedDate = null; 

        const { freeDayBtn, taskDayBtn, hwcalBtnSave } = logicHwcal.els;
        const settingTitleDate = document.querySelector('.hwcal_setting_panel .hwcal_current_date');
        const subjectSection = document.querySelector('.hwcal_subject_section');
        const subjectScrollArea = document.querySelector('.hwcal_subject_scroll_area');

        // 1. 修改头部标题
        if (settingTitleDate) settingTitleDate.innerText = "批量模式引导";

        // 2. 隐藏并重置按钮状态
        if (taskDayBtn) taskDayBtn.classList.remove('hwcal_mode_btn_active');
        if (freeDayBtn) freeDayBtn.classList.remove('hwcal_mode_btn_active');
        if (hwcalBtnSave) hwcalBtnSave.style.display = 'none';

        // 3. 渲染友好的操作提示（加点图标和排版，让它看起来很舒服）
        if (subjectScrollArea) subjectScrollArea.style.display = 'block';
        if (subjectSection) {
            subjectSection.style.cssText = ''; 
            subjectSection.innerHTML = `
            <div style="padding: 60px 20px; text-align: center; line-height: 1.8;">
                <div style="font-size: 40px; margin-bottom: 16px;">🖱️</div>
                <div style="color: var(--hwcal-text-main); font-size: 16px; font-weight: 900;">
                    第一步：在左侧日历选择日期
                </div>
                <div style="color: var(--hwcal-text-sub); font-size: 13px; font-weight: bold; margin-top: 12px; margin-bottom: 24px;">
                    ✨ 直接在日历上 <span style="background: #FFF0E5; padding: 2px 6px; border-radius: 4px; color: var(--hwcal-accent-deep);">按住鼠标拖拽</span> 即可自由框选<br>
                    ✨ 也支持按住 <span style="background: #F1E4D9; padding: 2px 6px; border-radius: 4px; color: var(--hwcal-text-main);">Shift</span> 键点击进行首尾连选<br>
                    <span style="opacity: 0.75; font-size: 12px;">（支持多次框选/点选叠加，已选项不会丢失哦）</span>
                </div>
                <div style="color: var(--hwcal-text-main); font-size: 15px; font-weight: 800; background: #FFFBF7; border: 1px dashed #F1DED2; padding: 10px; border-radius: 12px;">
                    选好日期后，请点击下方【选定修改】
                </div>
            </div>
        `;
        }
    },

    initSettingsEvents() {
        const { freeDayBtn, taskDayBtn, hwcalBtnSave, subjectScrollArea } = logicHwcal.els;

        if (taskDayBtn) {
            taskDayBtn.addEventListener('click', () => {
                taskDayBtn.classList.add('hwcal_mode_btn_active');
                freeDayBtn.classList.remove('hwcal_mode_btn_active');
                if (subjectScrollArea) subjectScrollArea.style.display = 'block';
            });
        }

        if (freeDayBtn) {
            freeDayBtn.addEventListener('click', () => {
                freeDayBtn.classList.add('hwcal_mode_btn_active');
                taskDayBtn.classList.remove('hwcal_mode_btn_active');
                if (subjectScrollArea) subjectScrollArea.style.display = 'none';
            });
        }

        if (hwcalBtnSave) {
            hwcalBtnSave.addEventListener('click', () => logicHwcal.right.handleSaveClick()); 
        }
    },

    extractFormData(isBatchMode = false) {
        const { taskDayBtn } = logicHwcal.els;
        const isTaskDay = taskDayBtn.classList.contains('hwcal_mode_btn_active');

        if (!isTaskDay) return { dayType: 0, tasks: [] };

        const finalTasks = [];
        const blocks = document.querySelectorAll('.hwcal_subject_block');
        
        blocks.forEach(block => {
            const subject = block.getAttribute('data-subject');
            const isChecked = block.querySelector('.hwcal_subject_toggle_cb').checked;
            
            if (isChecked) {
                const inputs = block.querySelectorAll('.hwcal_subject_input');
                const validContents = [];
                
                inputs.forEach(input => {
                    const val = input.value.trim();
                    if (val !== '') validContents.push(val);
                });

                if (validContents.length === 0) {
                    finalTasks.push({ subject: subject, content: "", isBatch: isBatchMode });
                } else {
                    validContents.forEach(content => {
                        finalTasks.push({ subject: subject, content: content, isBatch: isBatchMode });
                    });
                }
            }
        });

        return { dayType: 1, tasks: finalTasks };
    },

    saveDataToDates(targetDates, dayData) {
        if (!targetDates || targetDates.length === 0) return;

        const currentClass = logicHwcal.state.currentClass;
        const currentMonth = logicHwcal.state.currentMonth;

        if (!appData.assignments[currentClass]) appData.assignments[currentClass] = {};
        if (!appData.assignments[currentClass][currentMonth]) appData.assignments[currentClass][currentMonth] = {};

        const monthData = appData.assignments[currentClass][currentMonth];

        targetDates.forEach(dateStr => {
            monthData[dateStr] = JSON.parse(JSON.stringify(dayData));
        });

        logicUtils.showToastHTML(`<div class="cm-toast-title">设置成功</div>`);
        logicUtils.saveData();
        logicRight.refreshData();
    },

    handleSaveClick() {
        const { hwcalWrapper, hwcalBatchExit } = logicHwcal.els;
        const isBatchMode = hwcalWrapper.classList.contains("hwcal_batch_mode");

        let targetDates = [];

        if (isBatchMode) {
            const selectedCards = document.querySelectorAll('.hwcal_day_card.hwcal_batch_selected');
            if (selectedCards.length === 0) {
                alert("请先在左侧日历中勾选要批量设置的日期！");
                return;
            }
            selectedCards.forEach(card => {
                targetDates.push(card.getAttribute('data-day'));
            });
        } else {
            if (!logicHwcal.state.currentSelectedDate) {
                console.warn("未选择日期，无法保存");
                return;
            }
            targetDates.push(logicHwcal.state.currentSelectedDate);
        }

        const dayData = logicHwcal.right.extractFormData(isBatchMode);
        logicHwcal.right.saveDataToDates(targetDates, dayData);
        
        logicHwcal.center.renderCalendarGrid(); 

        if (isBatchMode) {
            if (targetDates.length > 0) {
                 logicHwcal.state.previousSelectedDate = targetDates[targetDates.length - 1];
            }
            const exitBtn = document.getElementById("hwcal_batch_exit");
            if (exitBtn) exitBtn.click(); 
        } else {
            const currentCard = document.querySelector(`.hwcal_day_card[data-day="${logicHwcal.state.currentSelectedDate}"]`);
            if (currentCard) currentCard.click();
        }
    }
};