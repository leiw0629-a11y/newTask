window.logicUndoLog = {
    state: {
        // 记录当前选中的班级
        currentClass: null,
    },
    
    get els() {
        return {
            classList: document.getElementById('undoLogCLassList'), // 注意：原代码此处是大写的L，保持与你HTML中一致
            undoLogClsTile: document.getElementById('undoLogClsTile'),
            undoLogList: document.getElementById('undoLogList'),
            undoLogDate: document.getElementById('undoLogDate'),
        };
    },
    
    init() {
        console.log("🏝️ 作业冒险岛：撤销日志，开始初始化...");
        
        // 1. 渲染基础模板
        if (appData.container && window.AppTemplates && window.AppTemplates.undoLog) {
            appData.container.innerHTML = window.AppTemplates.undoLog;
            console.log("✅ 撤销日志模板注入成功！");
        } else {
            console.error("❌ 撤销日志渲染失败：未找到容器或模板！");
            return;
        }

        // 2. 班级为空的拦截判断
        if (!appData.classes || appData.classes.length === 0) {
            console.warn("⚠️ 暂未设置班级，终止渲染撤销日志");
            this.renderEmptyState('noClassUndoLog');
            return; 
        }

        // 3. 初始化日期选择器 (默认今天，且最大日期为今天)
        this.initDatePicker();

        // 4. 渲染左侧班级列表
        const hasClasses = this.renderClassList();

        // 5. 绑定事件，并与顶部下拉框联动：优先使用 getCurrentClass()，否则用第一个班级
        if (hasClasses) {
            this.bindEvents();
            const targetClass = (logicUtils && logicUtils.getCurrentClass && logicUtils.getCurrentClass())
                || (appData.classes[0] && appData.classes[0].className);
            const isValid = targetClass && appData.classes.some(c => c.className === targetClass);
            const className = isValid ? targetClass : appData.classes[0].className;
            const targetEl = this.els.classList.querySelector(`[data-classname="${className}"]`);
            this.handleClassSwitch(className, targetEl || this.els.classList.firstElementChild);
        }
    },

    renderEmptyState(key) {
        const cfg = EmptyStates.configs[key] || EmptyStates.configs._default;
        if (this.els.classList) {
            this.els.classList.innerHTML = EmptyStates.renderSidebar(cfg.sidebarMsg || cfg.title);
        }
        if (this.els.undoLogList) {
            this.els.undoLogList.innerHTML = EmptyStates.renderCard(cfg);
        }
    },

    // 初始化时间选择器
    initDatePicker() {
        const dateInput = this.els.undoLogDate;
        if (!dateInput) return;

        // 获取今天日期字符串 YYYY-MM-DD
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const todayStr = `${yyyy}-${mm}-${dd}`;

        // 设置默认值为今天，且最大可选择日期为今天
        dateInput.value = todayStr;
        dateInput.max = todayStr;
    },

    // 渲染班级列表
    renderClassList() {
        const classListWrapper = this.els.classList;
        if (!classListWrapper) return false;

        // 调用公有方法注入纯文本 HTML
        if(typeof logicUtils !== 'undefined' && logicUtils.buildClassListHTML) {
            classListWrapper.innerHTML = logicUtils.buildClassListHTML();
        } else {
            // 兜底渲染逻辑，以防 logicUtils 未加载
            let html = '';
            appData.classes.forEach((cls, index) => {
                const activeClass = index === 0 ? 'active' : '';
                html += `<div class="common_class_item ${activeClass}" data-classname="${cls.className}">${cls.className}</div>`;
            });
            classListWrapper.innerHTML = html;
        }
        return true;
    },

    // 绑定事件
    bindEvents() {
        // 班级切换事件
        if (this.els.classList) {
            this.els.classList.addEventListener('click', (e) => {
                const targetItem = e.target.closest('.common_class_item');
                if (!targetItem) return;

                const className = targetItem.dataset.classname;
                if (this.state.currentClass === className) return;

                this.handleClassSwitch(className, targetItem);
            });
        }

        // 日期切换事件
        if (this.els.undoLogDate) {
            this.els.undoLogDate.addEventListener('change', () => {
                // 日期改变时，重新渲染表格
                this.renderList();
            });
        }
    },

    // 班级切换的具体逻辑
    handleClassSwitch(className, targetElement) {
        this.state.currentClass = className;
        // 同步外部班级下拉框显示状态 (与顶部下拉框联动)
        logicUtils.syncTopClassSelect(className);
        // 切换样式高亮
        const allItems = this.els.classList.querySelectorAll('.common_class_item');
        allItems.forEach(item => item.classList.remove('active'));
        if (targetElement) {
            targetElement.classList.add('active');
        }

        // 更新标题 (如果有相关DOM)
        if (this.els.undoLogClsTile) {
            this.els.undoLogClsTile.textContent = className;
        }

        // 触发数据加载与表格渲染
        this.renderList();
    },

    renderList() {
        if (!this.els.undoLogList) return; 
        
        const selectedDate = this.els.undoLogDate.value;
        const className = this.state.currentClass;
        let logsToRender = [];

        console.log(`👉 正在加载【${className}】在【${selectedDate}】的撤销日志数据...`);

        // 👇 核心修改 1：直接通过 班级 -> 日期 获取精确数据（使用可选链 ?. 更优雅）
        const dayData = appData.revokeLog?.[className]?.[selectedDate];

        // 👇 核心修改 2：去除多余的学生名单比对逻辑
        if (dayData) {
            for (const subject in dayData) {
                const subjectLogs = dayData[subject];
                if (Array.isArray(subjectLogs)) {
                    // 因为拿到的 dayData 已经是当前班级的了，直接全部推入渲染数组即可
                    subjectLogs.forEach(log => {
                        logsToRender.push({ ...log, subjectName: subject });
                    });
                }
            }
        }

        const listBody = this.els.undoLogList;

        // 空数据渲染
        if (logsToRender.length === 0) {
            listBody.innerHTML = EmptyStates.renderByKey('noRevokeLog');
            return;
        }

        // 恢复容器样式
        listBody.style.cssText = '';

        let listHTML = '';
        logsToRender.forEach(log => {
            listHTML += `
                <div class="undoLog_list_row">
                    <div class="undoLog_list_cell undoLog_col_name">${log.studentName || '-'}</div>
                    <div class="undoLog_list_cell undoLog_col_submit">${log.submitDate || '-'}</div>
                    <div class="undoLog_list_cell undoLog_col_subject">${log.subject || '-'}</div>
                    <div class="undoLog_list_cell undoLog_col_content">${log.content || '-'}</div>
                    <div class="undoLog_list_cell undoLog_col_revoke">${log.revokeTime || '-'}</div>
                    <div class="undoLog_list_cell undoLog_col_operator">${log.operator || '-'}</div>
                </div>
            `;
        });

        // 注入到新容器中
        listBody.innerHTML = listHTML;
    }
};