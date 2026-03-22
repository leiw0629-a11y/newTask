window.logicUndoTask = {
    state: {
        currentClass: "",
        currentDate: "",
        validDates: [],      // 允许撤销的有效日期数组
        dailyTasks: [],      // 当日收到的作业任务列表（提取自提交记录）
        currentTask: null,   // 当前选中的作业任务 {subject, content}
        selectedStudents: [] // 当前勾选准备撤销的学生名单
    },

    get els() {
        return {
            titleClsName : document.getElementById('undoTaskTitleName'),
            menu : document.getElementById('undoTaskClsMenu'),
            trigger : document.getElementById('undoTaskClassTrigger'),
            subjectList : document.getElementById('undoTaskSubjectList'),
            titleSub : document.getElementById('undoTaskTitleSub'),
            clsItem : document.getElementById('undoTaskClsItem'),
            stuDone : document.getElementById('undoTaskStuDone'),
            stuItems : document.getElementById('undoTaskStuItems'),
            StuSle : document.getElementById('undoTaskStuSle'),
            allCheckBox : document.getElementById('undoTaskAllCheck'),
            summitBtn : document.getElementById('undoTaskSubmit'),
            stuGrid : document.getElementById('undoTaskStuGrid'),
            dateSelect : document.getElementById('undoTaskDateSel')
        };
    },

    init() {
        if (appData.container && window.AppTemplates && window.AppTemplates.undoTask) {
            appData.container.innerHTML = window.AppTemplates.undoTask;
            this.bindEvents();
            this.loadData();
        } else {
            console.error("❌ 渲染失败：未找到容器或模板！");
        }
    },

    bindEvents() {
        let els = this.els;

        // 班级下拉触发
        els.trigger.addEventListener('click', (e) => this.toggleDropdown(e));

        // 班级选择 (事件委托)
        els.menu.addEventListener('click', (e) => {
            if(e.target.classList.contains('fusion_item')) {
                this.selectClass(e.target.innerText);
            }
        });

        // 日期变更
        els.dateSelect.addEventListener('change', (e) => {
            this.state.currentDate = e.target.value;
            this.loadDailyData();
        });

        // 科目切换 (事件委托)
        els.subjectList.addEventListener('click', (e) => {
            let item = e.target.closest('.common_subject_item');
            if (!item) return;
            
            els.subjectList.querySelector('.active')?.classList.remove('active');
            item.classList.add('active');

            // 从 data 属性中取回绑定的科目和内容
            this.state.currentTask = {
                subject: item.dataset.subject,
                content: item.dataset.content
            };
            this.renderStudents();
        });

        // 学生卡片勾选 (事件委托)
        els.stuGrid.addEventListener('click', (e) => {
            let card = e.target.closest('.common_stu_card');
            if (!card) return;

            card.classList.toggle('active');
            this.updateSelectionStats();
        });

        // 全选
        els.allCheckBox.querySelector('input').addEventListener('change', (e) => {
            let isChecked = e.target.checked;
            els.stuGrid.querySelectorAll('.common_stu_card').forEach(card => {
                if(isChecked) card.classList.add('active');
                else card.classList.remove('active');
            });
            this.updateSelectionStats();
        });

        // 确认撤销
        els.summitBtn.addEventListener('click', () => {
            if(this.state.selectedStudents.length === 0) {
                if(window.logicUtils) window.logicUtils.showToastHTML(`<div class="cm-toast-title">提示</div><div class="cm-toast-sub">请选择需要撤销的学生</div>`);
                return;
            }
            this.executeUndo();
        });

        // document 级点击：只绑定一次，切换页面后元素可能为 null，需判空
        if (!this._docClickBound) {
            this._docClickBound = true;
            document.addEventListener('click', () => {
                const e = this.els;
                if (e.menu) e.menu.classList.remove('show');
                if (e.trigger) e.trigger.classList.remove('open');
            });
        }
    },

    // ==========================================
    // 第一步 & 第二步：初始化班级和日期
    // ==========================================
    loadData() {
        let currentClass = window.logicUtils ? logicUtils.getCurrentClass() : "";
        if (!currentClass) {
            this.renderEmptyState('noClassUndo');
            return;
        }
        
        this.state.currentClass = currentClass;
        this.els.titleClsName.innerText = currentClass;

        // 【公有函数替换处】渲染班级列表
        if (window.logicUtils && logicUtils.renderClassMenuHTML) {
            this.els.menu.innerHTML = logicUtils.renderClassMenuHTML(appData.classes, currentClass);
        }

        // 获取有效撤销日期池 (假设 maxUndoDays 为 1)
        let maxDays = appData.defaultConfig.maxUndoDays || 1;
        this.state.validDates = window.logicUtils ? logicUtils.getValidActionDates(currentClass, maxDays) : [];

        if (this.state.validDates.length === 0) {
            this.renderEmptyState('noUndoData');
            return;
        }

        // 初始化日期控件 (用最新有效日兜底)
        this.state.currentDate = this.state.validDates[0];
        this.els.dateSelect.value = this.state.currentDate;
        
        // 【UI 限制逻辑】：限制原生 input type="date" 的范围，如果你用 laydate，请在这里初始化 laydate 组件并传入 this.state.validDates
        this.els.dateSelect.max = this.state.validDates[0];
        this.els.dateSelect.min = this.state.validDates[this.state.validDates.length - 1];

        this.loadDailyData();
    },

    // ==========================================
    // 第三步：加载当日布置数据并提取已提交的科目任务
    // ==========================================
    loadDailyData() {
        let { currentClass, currentDate } = this.state;
        let monthStr = currentDate.substring(0, 7);

        // 1. 直接获取当天的布置记录
        let dayAssignments = appData.assignments[currentClass]?.[monthStr]?.[currentDate];
        let tasks = dayAssignments ? (dayAssignments.tasks || []) : [];

        // 2. 核心逻辑：只抓取 isBatch 为 true 的作业（即有提交记录、可撤销的），并排序
        this.state.dailyTasks = tasks
            .filter(task => task.isBatch === true)
            .sort((a, b) => {
                let subCompare = a.subject.localeCompare(b.subject, 'zh-CN');
                if (subCompare !== 0) return subCompare;
                return a.content.localeCompare(b.content, 'zh-CN');
            });

        if (this.state.dailyTasks.length === 0) {
            this.renderEmptyState('noSubmissionsToday');
            return;
        }

        // 3. 维护当前选中的任务状态（防止重新渲染时选中高亮乱跳）
        let previousTask = this.state.currentTask;
        if (previousTask) {
            let stillExists = this.state.dailyTasks.find(t => t.subject === previousTask.subject && t.content === previousTask.content);
            this.state.currentTask = stillExists || this.state.dailyTasks[0];
        } else {
            this.state.currentTask = this.state.dailyTasks[0];
        }

        // 4. 触发渲染
        this.renderSubjects();
    },

    // ==========================================
    // 第四步：渲染科目列表
    // ==========================================
    renderSubjects() {
        const { dailyTasks, currentTask } = this.state;

        // 如果没有任务，直接清空容器
        if (!dailyTasks || dailyTasks.length === 0) {
            this.els.subjectList.innerHTML = "";
        } else {
            // 直接映射拼接 HTML 并赋值
            this.els.subjectList.innerHTML = dailyTasks.map(task => {
                let isActive = (currentTask && task.subject === currentTask.subject && task.content === currentTask.content) ? "active" : "";
                return `<div class="common_subject_item ${isActive}" data-subject="${task.subject}" data-content="${task.content}">${task.subject} ${task.content}</div>`;
            }).join('');
        }

        // 联动渲染右侧学生
        this.renderStudents(); 
    },

    // ==========================================
    // 第四步 & 第五步：渲染提交了该科目的学生及统计
    // ==========================================
    renderStudents() {
        let { currentClass, currentDate, currentTask } = this.state;
        let monthStr = currentDate.substring(0, 7);
        let dailySubmissions = appData.submissions?.[currentClass]?.[monthStr]?.[currentDate] || {};

        // 恢复容器样式，避免空状态残留的 inline 样式覆盖 common_stu_grid 的 grid 布局
        this.els.stuGrid.style.cssText = '';

        // 1. 找出提交了当前选中任务的学生
        let submittedStudents = [];
        for (let stuName in dailySubmissions) {
            let hasSubmitted = dailySubmissions[stuName].some(t => t.subject === currentTask.subject && t.content === currentTask.content);
            if (hasSubmitted) {
                submittedStudents.push(stuName);
            }
        }

        // 2. 渲染学生卡片 (默认全不选)
        let htmlStr = "";
        submittedStudents.forEach(stuName => {
            htmlStr += `<div class="common_stu_card" data-name="${stuName}">${stuName}</div>`;
        });
        this.els.stuGrid.innerHTML = htmlStr;

        // 3. 填充统计数据
        let totalClassStudents = appData.students.filter(s => s.className === currentClass).length;
        
        this.els.titleSub.innerText = `${currentTask.subject} ${currentTask.content}`;
        this.els.stuItems.innerText = totalClassStudents;
        this.els.stuDone.innerText = submittedStudents.length;
        
        // 重置状态
        this.els.allCheckBox.querySelector('input').checked = false;
        this.els.allCheckBox.style.display = 'inline-flex';
        this.els.summitBtn.style.display = 'inline-block';
        this.updateSelectionStats();
    },

    updateSelectionStats() {
        let selectedCards = this.els.stuGrid.querySelectorAll('.common_stu_card.active');
        this.state.selectedStudents = Array.from(selectedCards).map(card => card.dataset.name);
        this.els.StuSle.innerText = this.state.selectedStudents.length;

        // 联动全选按钮状态
        let totalCards = this.els.stuGrid.querySelectorAll('.common_stu_card').length;
        this.els.allCheckBox.querySelector('input').checked = (totalCards > 0 && selectedCards.length === totalCards);
    },

    renderEmptyState(key) {
        const cfg = EmptyStates.configs[key] || EmptyStates.configs._default;
        this.els.subjectList.innerHTML = "";
        this.els.titleSub.innerText = "-";
        this.els.stuItems.innerText = "0";
        this.els.stuDone.innerText = "0";
        this.els.StuSle.innerText = "0";
        this.els.allCheckBox.style.display = 'none';
        this.els.summitBtn.style.display = 'none';
        this.els.stuGrid.style.flex = '1';
        this.els.stuGrid.style.display = 'flex';
        this.els.stuGrid.style.flexDirection = 'column';
        this.els.stuGrid.innerHTML = EmptyStates.renderCard(cfg);
    },

    toggleDropdown(e) {
        e.stopPropagation();
        const { menu, trigger } = this.els;
        const isShow = menu.classList.contains('show');
        
        document.querySelectorAll('.fusion_menu').forEach(m => m.classList.remove('show'));
        document.querySelectorAll('.fusion_header_trigger').forEach(t => t.classList.remove('open'));

        if (!isShow) {
            menu.classList.add('show');
            trigger.classList.add('open');
        }
    },

    selectClass(className) {
        this.state.currentClass = className;
        this.els.titleClsName.innerText = className;
        // 同步外部班级下拉框显示状态 (与顶部下拉框联动)
        logicUtils.syncTopClassSelect(className);
        // 更新下拉菜单高亮状态
        const items = document.querySelectorAll('#undoTaskClsMenu .fusion_item');
        items.forEach(item => {
            if(item.innerText === className) item.classList.add('active');
            else item.classList.remove('active');
        });

        // 收起菜单
        this.els.menu.classList.remove('show');
        this.els.trigger.classList.remove('open');
        
        // 👇 核心修正：切换班级后，获取新班级的合法撤销日期池
        let maxDays = appData.defaultConfig.maxUndoDays || 1;
        this.state.validDates = window.logicUtils.getValidActionDates(className, maxDays);

        if (this.state.validDates.length === 0) {
            this.renderEmptyState('noClassUndoRecent');
            return;
        }

        // 校验现在的日期还在不在新班级的合法日期里。如果不在，自动跳到新班级的最新有效日
        if (!this.state.validDates.includes(this.state.currentDate)) {
            this.state.currentDate = this.state.validDates[0];
            this.els.dateSelect.value = this.state.currentDate;
        }

        // 更新日期选择器的可选范围
        this.els.dateSelect.max = this.state.validDates[0];
        this.els.dateSelect.min = this.state.validDates[this.state.validDates.length - 1];

        // 重新加载该班级当天的提交记录（loadDailyData 内部会自动去渲染科目列表并选中第一个）
        this.loadDailyData();
    },

    executeUndo() {
        let { currentClass, currentDate, currentTask, selectedStudents } = this.state;
        let monthStr = currentDate.substring(0, 7);

        // 1. 生成当前时间与操作人
        const now = new Date();
        const revokeTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const todayDateStr = revokeTime.substring(0, 10);
        
        let successCount = 0;

        // 2. 遍历勾选的学生，执行物理删除并写入日志
        selectedStudents.forEach(stuName => {
            let stuSubmissions = appData.submissions[currentClass]?.[monthStr]?.[currentDate]?.[stuName];
            if (!stuSubmissions) return;

            let taskIndex = stuSubmissions.findIndex(t => t.subject === currentTask.subject && t.content === currentTask.content);

            if (taskIndex !== -1) {
                let deletedTask = stuSubmissions[taskIndex];

                // --- 写入撤销日志 ---
                if (!appData.revokeLog) appData.revokeLog = {};
                // 1. 新增：最外层初始化班级
                if (!appData.revokeLog[currentClass]) appData.revokeLog[currentClass] = {};
                // 2. 修改：在班级下初始化日期
                if (!appData.revokeLog[currentClass][todayDateStr]) appData.revokeLog[currentClass][todayDateStr] = {};
                // 3. 修改：在日期下初始化科目
                if (!appData.revokeLog[currentClass][todayDateStr][currentTask.subject]) appData.revokeLog[currentClass][todayDateStr][currentTask.subject] = [];

                // 4. 修改：推入数据时加上 currentClass 路径
                appData.revokeLog[currentClass][todayDateStr][currentTask.subject].push({
                    studentName: stuName,
                    subject: currentTask.subject,
                    content: currentTask.content,
                    submitDate: deletedTask.submitTime || "-",
                    revokeTime: revokeTime,
                    operator: "-" // 预留操作人
                });

                // --- 物理删除提交记录 ---
                stuSubmissions.splice(taskIndex, 1);
                successCount++;

                // --- 防脏数据处理：清理空节点 ---
                if (stuSubmissions.length === 0) {
                    delete appData.submissions[currentClass][monthStr][currentDate][stuName];
                    if (Object.keys(appData.submissions[currentClass][monthStr][currentDate]).length === 0) {
                        delete appData.submissions[currentClass][monthStr][currentDate];
                    }
                }
            }
        });

        // 只有在真正发生了撤销操作时，才去执行后续判断
        if (successCount > 0) {
            let remainingSubmissions = appData.submissions[currentClass]?.[monthStr]?.[currentDate] || {};
            
            // 3. 极简优化：一行代码判断是否还有人保留了该作业
            // Object.values 拿到所有学生的作业数组，some 判断只要有任何一个学生还拥有该任务，就返回 true
            let stillHasSubmissions = Object.values(remainingSubmissions).some(stuTasks => 
                stuTasks.some(t => t.subject === currentTask.subject && t.content === currentTask.content)
            );

            // 4. 如果全班都没了（stillHasSubmissions 为 false），去 assignments 里把 isBatch 拨回 false
            if (!stillHasSubmissions) {
                let dayAssignments = appData.assignments[currentClass]?.[monthStr]?.[currentDate];
                // 使用可选链 (?.) 进一步简化深层对象查找
                let assignTask = dayAssignments?.tasks?.find(t => 
                    t.subject === currentTask.subject && t.content === currentTask.content
                );
                if (assignTask) {
                    assignTask.isBatch = false;
                }
            }

            // 5. 保存数据与提示
            logicUtils.saveData();
            // 渲染右侧面板
            logicRight.refreshData();
            logicUtils.showToastHTML(`
                <div class="cm-toast-title">撤销成功</div>
                <div class="cm-toast-sub">已成功撤销 ${successCount} 名同学的作业记录</div>
            `);

            // 6. 重置勾选池并重新加载数据渲染
            this.state.selectedStudents = [];
            this.loadDailyData(); 
        }
    }
};