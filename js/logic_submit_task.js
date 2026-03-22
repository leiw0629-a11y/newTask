window.logicSubmitTask = {
    get els() {
        return {
            isBthDateInput : document.getElementById('isBthDateInput'),
            isBthSujectList : document.getElementById('isBthSujectList'),
            isBthTitleName : document.getElementById('isBthTitleName'),
            classStuNum : document.getElementById('classStuNum'),
            isBthDueCount :document.getElementById('isBthDueCount'),
            isBthActualCount : document.getElementById('isBthActualCount'),
            isBthAllSelect :document.getElementById('isBthAllSelect'),
            isBthBtn : document.getElementById('isBthBtn'),
            taskSubmitTtile : document.getElementById('taskSubmitTtile'),
            isBthTaskStuCard : document.getElementById('isBthTaskStuCard') // <- 绑上你的新ID
        };
    },
    
    // 记录当前正在录入的作业在 tasks 数组中的真实索引
    currentTaskIndex: 0, 

    init() {
        if (appData.container && window.AppTemplates && window.AppTemplates.submitTask) {
            appData.container.innerHTML = window.AppTemplates.submitTask;
            console.log("✅ 提交作业渲染成功！");
            
            this.initDatePicker();
            this.bindEvents();
            this.render(); // 🚀 触发首次核心渲染流
        } else {
            console.error("❌ 渲染失败：未找到容器或模板！");
        }
    },

    // 初始化日期选择器 (限制最大可选日期为今天)
    initDatePicker() {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const todayStr = `${year}-${month}-${day}`; // YYYY-MM-DD
        
        if(this.els.isBthDateInput) {
            this.els.isBthDateInput.max = todayStr; // 核心：限制不可选未来
            this.els.isBthDateInput.value = todayStr; // 默认今天
        }
    },

    // 辅助获取当天的作业数组
    getTodayTasks() {
        const className = logicUtils.getCurrentClass();
        if (!className) return null;

        const dateStr = this.els.isBthDateInput.value;
        if (!dateStr) return null;
        
        const monthStr = dateStr.substring(0, 7); // 截取 YYYY-MM
        
        // 防呆：一层层安全解析，防止报错
        const classData = appData.assignments[className];
        if (classData && classData[monthStr] && classData[monthStr][dateStr]) {
            return classData[monthStr][dateStr].tasks || [];
        }
        return [];
    },

    // 🎯 核心渲染路由器：根据数据状态分发到不同视图
    render() {
        const className = logicUtils.getCurrentClass();
        
        // 状态 1：没有设置班级
        if (!className) {
            this.renderEmptyState("暂未设置班级");
            return;
        }

        const tasks = this.getTodayTasks();

        // 状态 2：当日没作业
        if (!tasks || tasks.length === 0) {
            this.renderEmptyState("今日没有设置作业");
            return;
        }

        // --- 数据分离与排序 (未交的在前，已交沉底) ---
        // 记录 originalIndex 是因为我们要操作源数组去改 isBatch，需要记住它原本的位置
        const unsubmittedTasks = tasks.map((t, i) => ({...t, originalIndex: i})).filter(t => !t.isBatch);
        const submittedTasks = tasks.map((t, i) => ({...t, originalIndex: i})).filter(t => t.isBatch);
        const sortedTasks = [...unsubmittedTasks, ...submittedTasks];

        // 状态 3：当日作业全部录入完成
        if (unsubmittedTasks.length === 0) {
            this.renderAllDoneState(sortedTasks);
            return;
        }

        // 状态 4：正常录入 (每次重绘，默认挑第一个还没交的)
        this.currentTaskIndex = unsubmittedTasks[0].originalIndex; 
        this.renderSidebar(sortedTasks);
        this.renderMainContent(tasks[this.currentTaskIndex]);
    },

    // ---- 以下为各种状态对应的具体渲染函数 ----

    // 渲染空视图 (无班级 / 无作业)
    renderEmptyState(msg) {
        const { isBthSujectList, isBthTitleName, taskSubmitTtile, isBthTaskStuCard, isBthDateInput } = this.els;
        const actionGroup = document.querySelector('.isBth_action_group');
        const cfg = msg === "暂未设置班级" ? EmptyStates.configs.noClass
            : msg === "今日没有设置作业" ? EmptyStates.configs.noHomeworkToday : null;

        // 1. 处理左侧科目列表为空
        if (isBthSujectList) {
            isBthSujectList.innerHTML = EmptyStates.renderSidebar(msg);
        }

        // 2. 处理右侧表头状态
        if (isBthTitleName) isBthTitleName.textContent = msg;
        if (taskSubmitTtile) taskSubmitTtile.style.display = 'none';
        if (actionGroup) actionGroup.style.display = 'none';

        // 3. 处理左侧日期选择器的显示/隐藏
        if (isBthDateInput) {
            const dateWrapper = isBthDateInput.closest('.isBth_date_wrapper');
            if (dateWrapper) dateWrapper.style.display = (msg === "暂未设置班级") ? 'none' : 'inline-flex';
        }

        // 4. 渲染主区域空状态
        if (isBthTaskStuCard && cfg) {
            isBthTaskStuCard.style.flex = '1';
            isBthTaskStuCard.style.display = 'flex';
            isBthTaskStuCard.style.flexDirection = 'column';
            isBthTaskStuCard.innerHTML = EmptyStates.renderCard(cfg);
        }
    },

        // 渲染全部完成视图
    renderAllDoneState(sortedTasks) {
        const { isBthTitleName, taskSubmitTtile, isBthTaskStuCard, isBthDateInput } = this.els;
        const actionGroup = document.querySelector('.isBth_action_group');

        // 保留原本的侧边栏渲染逻辑
        this.renderSidebar(sortedTasks, -1); 
        
        // 处理右侧表头状态
        if (isBthTitleName) isBthTitleName.textContent = "全部录入完成";
        if (taskSubmitTtile) taskSubmitTtile.style.display = 'none'; 
        if (actionGroup) actionGroup.style.display = 'none'; 

        // 👇 确保时间选择器外壳和内容是显示出来的，方便查以前的
        if (isBthDateInput) {
            const dateWrapper = isBthDateInput.closest('.isBth_date_wrapper');
            if (dateWrapper) dateWrapper.style.display = 'inline-flex';
        }
        
        if (isBthTaskStuCard) {
            isBthTaskStuCard.style.flex = '1';
            isBthTaskStuCard.style.display = 'flex';
            isBthTaskStuCard.style.flexDirection = 'column';
            isBthTaskStuCard.innerHTML = EmptyStates.renderByKey('allDone');
        }
    },

    // 渲染左侧科目列表
    renderSidebar(sortedTasks, activeOriginalIndex = this.currentTaskIndex) {
        const { isBthSujectList } = this.els;
        isBthSujectList.innerHTML = '';

        sortedTasks.forEach(task => {
            const el = document.createElement('div');
            el.className = 'common_subject_item';
            
            // 👇 核心修改：判断 content 是否有值，有则加空格拼接，无则只显示 subject
            const displayText = task.content ? `${task.subject} ${task.content}` : task.subject;
            
            if (task.isBatch) {
                // 沉底且不可点击的样式
                el.classList.add('isBth_item_recorded');
                // 直接使用拼接好的 displayText
                el.innerHTML = `${displayText} <span class="recorded_tag">(已录)</span>`; 
            } else {
                // 直接使用拼接好的 displayText
                el.innerHTML = displayText;
                
                if (task.originalIndex === activeOriginalIndex) {
                    el.classList.add('active');
                }
                // 绑定点击切换逻辑
                el.onclick = () => {
                    this.currentTaskIndex = task.originalIndex;
                    this.renderSidebar(sortedTasks, this.currentTaskIndex); // 只更新侧边栏状态
                    
                    // 获取源数据并重新渲染右侧
                    const rawTasks = appData.assignments[logicUtils.getCurrentClass()][this.els.isBthDateInput.value.substring(0,7)][this.els.isBthDateInput.value].tasks;
                    this.renderMainContent(rawTasks[this.currentTaskIndex]);
                };
            }
            
            isBthSujectList.appendChild(el);
        });
    },

    // 渲染主内容区 (学生列表、统计数据)
    renderMainContent(task) {
        const { isBthTitleName, taskSubmitTtile, isBthTaskStuCard, classStuNum, isBthDueCount, isBthAllSelect, isBthDateInput } = this.els;
        const actionGroup = document.querySelector('.isBth_action_group');

        // 把隐藏的东西恢复显示出来
        taskSubmitTtile.style.display = 'block';
        if (actionGroup) actionGroup.style.display = 'flex';
        if (isBthDateInput) isBthDateInput.style.display = '';
        // 恢复容器样式，避免空状态残留的 inline 样式覆盖 common_stu_grid 的 grid 布局
        isBthTaskStuCard.style.cssText = '';
        
        const checkbox = isBthAllSelect.querySelector('input[type="checkbox"]');
        if(checkbox) checkbox.checked = false;

        isBthTitleName.textContent = `${task.subject} - ${task.content}`;

        const className = logicUtils.getCurrentClass();
        const students = appData.students.filter(s => s.className === className);
        
        isBthTaskStuCard.innerHTML = '';
        students.forEach(stu => {
            const el = document.createElement('div');
            el.className = 'common_stu_card'; 
            el.textContent = stu.studentName;
            el.dataset.studentName = stu.studentName; 
            
            el.onclick = () => {
                el.classList.toggle('active');
                this.updateStats(); 
            };
            
            isBthTaskStuCard.appendChild(el);
        });

        classStuNum.textContent = students.length;
        isBthDueCount.textContent = students.length;
        this.updateStats();
    },

    // 更新实交人数并联动全选框
    updateStats() {
        const { isBthActualCount, isBthTaskStuCard, isBthAllSelect } = this.els;
        const allCards = isBthTaskStuCard.querySelectorAll('.common_stu_card');
        const activeCards = isBthTaskStuCard.querySelectorAll('.common_stu_card.active');
        
        isBthActualCount.textContent = activeCards.length;
        
        // 全选联动判断
        const checkbox = isBthAllSelect.querySelector('input[type="checkbox"]');
        if (checkbox && allCards.length > 0) {
            checkbox.checked = (allCards.length === activeCards.length);
        }
    },

    // ---- 事件绑定区 ----
    bindEvents() {
        // 1. 日期切换，直接走核心渲染流
        this.els.isBthDateInput.addEventListener('change', () => {
            this.render();
        });

        // 2. 全选/取消全选
        const allSelectCheckbox = this.els.isBthAllSelect.querySelector('input[type="checkbox"]');
        if(allSelectCheckbox) {
            allSelectCheckbox.addEventListener('change', (e) => {
                const isChecked = e.target.checked;
                const allCards = this.els.isBthTaskStuCard.querySelectorAll('.common_stu_card');
                allCards.forEach(card => {
                    if (isChecked) card.classList.add('active');
                    else card.classList.remove('active');
                });
                this.updateStats();
            });
        }

        // 3. 点击完成录入
        this.els.isBthBtn.addEventListener('click', () => {
            this.submitTask();
        });
    },

    submitTask() {
        const className = logicUtils.getCurrentClass();
        const dateStr = this.els.isBthDateInput.value;
        const monthStr = dateStr.substring(0, 7);
        
        // 1. 获取刚刚在处理的这个 task 的引用，把状态改成 true
        const task = appData.assignments[className][monthStr][dateStr].tasks[this.currentTaskIndex];
        task.isBatch = true; 

        // 2. 收集选中的学生
        const activeCards = this.els.isBthTaskStuCard.querySelectorAll('.common_stu_card.active');
        const submittedStudents = Array.from(activeCards).map(card => card.dataset.studentName);
    
        // a. 生成当前时间 (格式: YYYY-MM-DD HH:mm)
        const now = new Date();
        const currentSubmitTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        // b. 安全初始化嵌套对象（防呆设计，如果没有对应层级就创建，防止报错）
        if (!appData.submissions[className]) appData.submissions[className] = {};
        if (!appData.submissions[className][monthStr]) appData.submissions[className][monthStr] = {};
        if (!appData.submissions[className][monthStr][dateStr]) appData.submissions[className][monthStr][dateStr] = {};

        const dateSubmissions = appData.submissions[className][monthStr][dateStr];

        // c. 遍历选中的学生，把详细作业记录塞进去
        submittedStudents.forEach(stuName => {
            if (!dateSubmissions[stuName]) {
                dateSubmissions[stuName] = [];
            }
            
            // 防重复判断：万一老师误操作点两次，防止同一项作业被塞进去两遍
            const alreadySubmitted = dateSubmissions[stuName].some(sub => 
                sub.subject === task.subject && sub.content === task.content
            );

            if (!alreadySubmitted) {
                dateSubmissions[stuName].push({
                    subject: task.subject,
                    content: task.content,
                    submitTime: currentSubmitTime,
                    isLate: false,       // 正常批量提交，所以不算补交
                    isGraded: false,     // 刚交上来，还没批改/订正
                    tag: "",
                    remark: ""
                });
            }
        });

        // 3. 弹窗提示并保存
        logicUtils.showToastHTML(`
            <div class="cm-toast-title">提交作业成功！</div>
            <div class="cm-toast-sub">${task.subject} ${task.content} | 实交人数：${submittedStudents.length}</div>
        `);
        logicUtils.saveData();
        
        // 4. 重头走一遍 render
        this.render();
        logicRight.refreshData();
    }
};