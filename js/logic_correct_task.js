window.logicCorrectTask = {
    // ==========================================
    // 状态管理
    // ==========================================
    state: {
        currentClass: "",
        currentDate: "",
        validDates: [],      
        dailyTasks:[],      
        currentTask: null,    
        currentStudent: "",     // 当前选中的学生姓名
        studentSubmissions:[], // 当前任务下交了作业的学生列表数据

        currentEditData: {
            tag: "",
            remark: ""
        }
    },

    // ==========================================
    // 统一获取 DOM 元素
    // ==========================================
    get els() {
        return {
            dateSel: document.getElementById('correctTaskDateSel'),
            classTrigger: document.getElementById('correctTaskClassTrigger'),
            clsName: document.getElementById('correctTaskClsName'),
            clsMenu: document.getElementById('correctTaskClsMenu'),
            subjectList: document.getElementById('correctTaskSubjectList'),
            formArea : document.getElementById('correctFormArea'), // 最右侧容器
            stuList : document.getElementById('correctTaskStuList'),// 学生列表
            progress : document.getElementById('correctTaskProgress'),// 已完成 3 / 6
            mainTitle : document.getElementById('correctTaskMainTitle'), // 301 艾思怡 · 语文 BBB
            levelGroup: document.getElementById('correctTaskLevelGroup'), // 作业评级标签
            quickGroup: document.getElementById('correctTaskQuickGroup'), // 快捷批语胶囊
            saveStayBtn: document.getElementById('correctTaskSaveStayBtn'), // 保存并停留
            saveNextBtn : document.getElementById('correctTaskSaveNextBtn'), // 保存并继续

            mainPanel: document.getElementById('correctTaskMainPanel'),
            textarea: document.getElementById('correctTaskTextarea')
        };
    },

    init() {
        if (appData.container && window.AppTemplates && window.AppTemplates.correctTask) {
            appData.container.innerHTML = window.AppTemplates.correctTask;
            this.bindEvents();
            this.loadData(); // 初始化班级和日期
        } else {
            console.error("❌ 订正作业渲染失败：未找到容器或模板！");
        }
    },

    // ==========================================
    // 事件绑定
    // ==========================================
    bindEvents() {
        let els = this.els;

        // 1. 班级下拉触发
        els.classTrigger.addEventListener('click', (e) => this.toggleDropdown(e));

        // 2. 班级选择 (事件委托)
        els.clsMenu.addEventListener('click', (e) => {
            if(e.target.classList.contains('fusion_item')) {
                this.selectClass(e.target.innerText);
            }
        });

        // 3. 日期变更联动
        els.dateSel.addEventListener('change', (e) => {
            this.state.currentDate = e.target.value;

            // 关键：切日期时，科目和学生都重置
            this.state.currentTask = null;
            this.state.currentStudent = '';
            this.state.studentSubmissions = [];
            this.state.currentEditData = {
                tag: '',
                remark: ''
            };

            this.loadDailyData();
        });

        // 4. 科目切换 (事件委托)
        els.subjectList.addEventListener('click', (e) => {
            let item = e.target.closest('.common_subject_item');
            if (!item) return;
            
            // 切换高亮
            els.subjectList.querySelector('.active')?.classList.remove('active');
            item.classList.add('active');

            // 更新当前选中任务
            this.state.currentTask = {
                subject: item.dataset.subject,
                content: item.dataset.content
            };

            // 关键：切换科目时，学生重置为第一个
            this.state.currentStudent = '';
            this.state.currentEditData = {
                tag: '',
                remark: ''
            };
            
            this.renderStudents();
        });

        // 5. 学生列表切换 (事件委托)
        els.stuList.addEventListener('click', (e) => {
            let item = e.target.closest('.correct_student_item');
            if (!item) return;

            // 切换高亮
            els.stuList.querySelector('.correct_active')?.classList.remove('correct_active');
            item.classList.add('correct_active');

            // 更新当前选中学生
            this.state.currentStudent = item.dataset.student;

            // 触发右侧批改面板渲染（留空占位）
            this.renderCorrectPanel();
        });

        // 6. 评级标签唯一选中
        els.levelGroup.addEventListener('click', (e) => {
            let btn = e.target.closest('.correct_level_btn');
            if (!btn) return;

            els.levelGroup.querySelectorAll('.correct_level_btn').forEach(item => {
                item.classList.remove('correct_selected');
            });

            btn.classList.add('correct_selected');
            this.state.currentEditData.tag = btn.dataset.tag || btn.innerText.trim();
        });

        // 7. 快捷短语唯一选中
        els.quickGroup.addEventListener('click', (e) => {
            let btn = e.target.closest('.correct_quick_btn');
            if (!btn) return;

            els.quickGroup.querySelectorAll('.correct_quick_btn').forEach(item => {
                item.classList.remove('correct_selected');
            });

            btn.classList.add('correct_selected');
            const textarea = this.els.textarea;
            const tag = btn.dataset.tag || btn.innerText.trim();
            const match = appData.quickRemarks.find(item => item.tag === tag);
            
            if (match) {
                textarea.value = match.text;
                // 👇 【关键修复】：必须同步更新 state 数据
                this.state.currentEditData.remark = match.text; 
            } else {
                textarea.value = '';
                this.state.currentEditData.remark = '';
            }
        });

        // 8. 备注输入同步
        els.textarea.addEventListener('input', (e) => {
            this.state.currentEditData.remark = e.target.value;
        });

        // 保存并停留
        els.saveStayBtn.addEventListener('click', () => {
            if (this.saveCorrectData()) {
                // 数据已保存，直接让学生列表重新渲染（它会自动更新“已批改”状态并正确回显右侧表单）
                this.renderStudents(); 
            }
        });
        
        // 保存并下一个
        els.saveNextBtn.addEventListener('click', () => {
            if (this.saveCorrectData()) {
                const nextStudent = this.getNextStudent();
                
                if (nextStudent) {
                    // 还有下一个学生，正常切换
                    this.state.currentStudent = nextStudent;
                    this.renderStudents(true); 
                } else {
                    // 没有下一个学生了，清空选中状态
                    alert("太棒了！当前科目的作业已全部批改完成！");
                    this.state.currentStudent = '';
                    
                    // 👇 传 false，告诉它不要再自动选第一个了！
                    this.renderStudents(false); 
                }
            }
        });

        // document 级点击：只绑定一次，切换页面后元素可能为 null，需判空
        if (!this._docClickBound) {
            this._docClickBound = true;
            document.addEventListener('click', () => {
                const e = this.els;
                if (e.clsMenu) e.clsMenu.classList.remove('show');
                if (e.classTrigger) e.classTrigger.classList.remove('open');
            });
        }
    },

    // ==========================================
    // 初始化班级和日期
    // ==========================================
    loadData() {
        let currentClass = window.logicUtils ? logicUtils.getCurrentClass() : "";
        if (!currentClass) {
            this.renderEmptyState('noClassCorrect');
            return;
        }
        
        this.state.currentClass = currentClass;
        this.els.clsName.innerText = currentClass;

        // 渲染班级下拉菜单
        if (window.logicUtils && logicUtils.renderClassMenuHTML) {
            this.els.clsMenu.innerHTML = logicUtils.renderClassMenuHTML(appData.classes, currentClass);
        }

        // 获取今天日期 (YYYY-MM-DD)
        let now = new Date();
        let todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        // 初始化日期控件（默认选今天，且最大只能选今天）
        this.state.currentDate = todayStr;
        this.els.dateSel.value = this.state.currentDate;
        this.els.dateSel.max = todayStr; 
        this.els.dateSel.removeAttribute('min'); // 不限制过去的时间

        this.loadDailyData();
    },

    // ==========================================
    // 加载当日科目（同撤销逻辑，抓 isBatch === true）
    // ==========================================
    loadDailyData() {
        let { currentClass, currentDate } = this.state;
        let monthStr = currentDate.substring(0, 7);

        // 直接获取当天的布置记录
        let dayAssignments = appData.assignments[currentClass]?.[monthStr]?.[currentDate];
        let tasks = dayAssignments ? (dayAssignments.tasks || []) : [];

        // 核心逻辑：过滤并排序已提交的科目
        this.state.dailyTasks = tasks
            .filter(task => task.isBatch === true)
            .sort((a, b) => {
                let subCompare = a.subject.localeCompare(b.subject, 'zh-CN');
                if (subCompare !== 0) return subCompare;
                return a.content.localeCompare(b.content, 'zh-CN');
            });

        if (this.state.dailyTasks.length === 0) {
            this.renderEmptyState('noCorrectTaskToday');
            return;
        }

        // 默认选中第一个科目
        this.state.currentTask = this.state.dailyTasks[0];

        // 默认让学生也重新从第一个开始
        this.state.currentStudent = '';

        this.renderSubjects();
    },

    // ==========================================
    // 渲染科目列表
    // ==========================================
    renderSubjects() {
        const { dailyTasks, currentTask } = this.state;

        if (!dailyTasks || dailyTasks.length === 0) {
            this.els.subjectList.innerHTML = "";
        } else {
            this.els.subjectList.innerHTML = dailyTasks.map(task => {
                let isActive = (currentTask && task.subject === currentTask.subject && task.content === currentTask.content) ? "active" : "";
                return `<div class="common_subject_item ${isActive}" data-subject="${task.subject}" data-content="${task.content}">${task.subject} ${task.content}</div>`;
            }).join('');
        }

        // 联动渲染学生
        this.renderStudents(); 
    },

    // ==========================================
    // 班级下拉与切换交互逻辑
    // ==========================================
    toggleDropdown(e) {
        e.stopPropagation();
        const { clsMenu, classTrigger } = this.els;
        const isShow = clsMenu.classList.contains('show');
        
        document.querySelectorAll('.fusion_menu').forEach(m => m.classList.remove('show'));
        document.querySelectorAll('.fusion_header_trigger').forEach(t => t.classList.remove('open'));

        if (!isShow) {
            clsMenu.classList.add('show');
            classTrigger.classList.add('open');
        }
    },

    selectClass(className) {
        this.state.currentClass = className;
        this.els.clsName.innerText = className;
        // 同步外部班级下拉框显示状态 (与顶部下拉框联动)
        logicUtils.syncTopClassSelect(className);
        // 更新下拉菜单高亮状态 
        const items = document.querySelectorAll('#correctTaskClsMenu .fusion_item');
        items.forEach(item => {
            if(item.innerText === className) item.classList.add('active');
            else item.classList.remove('active');
        });

        this.els.clsMenu.classList.remove('show');
        this.els.classTrigger.classList.remove('open');

        // 关键：切班级时，科目和学生都重置
        this.state.currentTask = null;
        this.state.currentStudent = '';
        this.state.studentSubmissions = [];
        this.state.currentEditData = {
            tag: '',
            remark: ''
        };
        
        this.loadDailyData();
    },

    // ==========================================
    // 渲染该科目下交了作业的学生
    // ==========================================
    renderStudents(autoSelectFirst = true) {
        const { currentClass, currentDate, currentTask } = this.state;
        const stuListEl = this.els.stuList;

        if (!currentClass || !currentDate || !currentTask) {
            stuListEl.innerHTML = "";
            return;
        }

        // 提取年月以匹配 submissions 结构: "YYYY-MM"
        const monthStr = currentDate.substring(0, 7);
        // 获取当前班级、当月的这天所有交作业记录
        const daySubmissions = appData.submissions?.[currentClass]?.[monthStr]?.[currentDate] || {};

        let submittedStudents =[];

        // 遍历这天所有交了作业的学生，找出匹配当前科目和当前内容的记录
        for (let stuName in daySubmissions) {
            let tasks = daySubmissions[stuName] ||[];
            let matchedTask = tasks.find(t => t.subject === currentTask.subject && t.content === currentTask.content);
            
            if (matchedTask) {
                submittedStudents.push({
                    studentName: stuName,
                    taskData: matchedTask
                });
            }
        }

        this.state.studentSubmissions = submittedStudents;

        // 如果没有学生交作业
        if (submittedStudents.length === 0) {
            stuListEl.innerHTML = `<div style="padding: 20px; text-align: center; color: #999; font-size: 13px;">无学生提交该作业</div>`;
            return;
        }

        // 按学生姓名拼音排序（或学号前缀）
        submittedStudents.sort((a, b) => a.studentName.localeCompare(b.studentName, 'zh-CN'));

        // 如果当前没有选中学生，或者之前选中的学生不在当前列表中，默认选中第一个
        if (autoSelectFirst && (!this.state.currentStudent || !submittedStudents.find(s => s.studentName === this.state.currentStudent))) {
            this.state.currentStudent = submittedStudents[0].studentName;
        }

        // 拼接学生列表 HTML
        let html = submittedStudents.map(item => {
            let isActive = item.studentName === this.state.currentStudent ? "correct_active" : "";
            let task = item.taskData;
            
            let statusText = "未批改";
            // 👇 修改 1：使用全新的基础胶囊类名
            let statusClass = "correct_status_capsule tag-gray"; 

            if (task.isGraded) {
                statusText = task.tag || "已批改";
                // 找出对应的作业标签配置
                let tagDef = appData.homeworkTags.find(t => t.name === task.tag);
                
                if (tagDef && tagDef.color) {
                    // tagDef.color 可能存的是 "c-green" 或 "tag-green"
                    let colorWordMatch = tagDef.color.match(/(?:c-|tag-)([a-z]+)/i);
                    if (colorWordMatch && colorWordMatch[1]) {
                        // 👇 修改 2：拼装出专属胶囊颜色类名，例如 correct_status_capsule tag-green
                        statusClass = `correct_status_capsule tag-${colorWordMatch[1]}`;
                    }
                }
            }

            return `
                <div class="correct_student_item ${isActive}" data-student="${item.studentName}">
                    <div class="correct_student_name">${item.studentName}</div>
                    <div class="correct_student_status ${statusClass}">${statusText}</div>
                </div>
            `;
        }).join('');

        stuListEl.innerHTML = html;

        // 联动渲染右侧批改面板
        this.renderCorrectPanel();
    },

    // ==========================================
    // 获取当前选中学生的提交记录
    // ==========================================
    getCurrentSubmissionRecord() {
        const { studentSubmissions, currentStudent } = this.state;
        let currentItem = studentSubmissions.find(item => item.studentName === currentStudent);
        return currentItem ? currentItem.taskData : null;
    },

    // ==========================================
    // 右侧提示：必须先设置批改标签
    // ==========================================
    showCorrectConfigTip(msg) {
        const { formArea, mainPanel } = this.els;

        formArea.style.display = 'none';

        let tipEl = document.getElementById('correctTaskConfigTip');
        if (!tipEl) {
            tipEl = document.createElement('div');
            tipEl.id = 'correctTaskConfigTip';
            tipEl.style.padding = '40px 20px';
            tipEl.style.textAlign = 'center';
            tipEl.style.color = '#999';
            tipEl.style.fontSize = '14px';
            tipEl.style.lineHeight = '1.8';
            mainPanel.appendChild(tipEl);
        }

        tipEl.innerHTML = msg || '请先设置作业批改标签';
    },

    hideCorrectConfigTip() {
        const { formArea } = this.els;
        formArea.style.display = '';

        let tipEl = document.getElementById('correctTaskConfigTip');
        if (tipEl) tipEl.remove();
    },

    // ==========================================
    // 渲染评级标签
    // ==========================================
    renderLevelTags() {
        const { levelGroup } = this.els;
        const tags = Array.isArray(appData.homeworkTags) ? appData.homeworkTags : [];

        if (tags.length === 0) {
            levelGroup.innerHTML = '';
            return;
        }

        levelGroup.innerHTML = tags.map(item => {
            let isSelected = this.state.currentEditData.tag === item.name ? 'correct_selected' : '';
            return `
                <button class="correct_level_btn ${isSelected}" data-tag="${item.name}">
                    ${item.name}
                </button>
            `;
        }).join('');
    },

    // ==========================================
    // 渲染快捷短语
    // ==========================================
    renderQuickRemarks() {
    const { quickGroup } = this.els;
        const remarks = Array.isArray(appData.quickRemarks) ? appData.quickRemarks : [];

        if (remarks.length === 0) {
            quickGroup.innerHTML = `<div style="color:#999;font-size:13px;">暂未设置快捷短语</div>`;
            return;
        }

        quickGroup.innerHTML = remarks.map(item => {
            const tag = item.tag || '';
            return `
                <button class="correct_quick_btn" data-tag="${tag}">
                    ${tag}
                </button>
            `;
        }).join('');
    },

    // ==========================================
    // 回显当前学生的批改数据
    // ==========================================
    fillCurrentEditData(record) {
        this.state.currentEditData = {
            tag: record?.tag || '',
            remark: record?.remark || ''
        };
    },

    // ==========================================
    // 更新右上角标题和进度
    // ==========================================
    updateMainHeader() {
        const { currentStudent, currentTask, studentSubmissions } = this.state;

        if (!currentStudent || !currentTask) {
            this.els.mainTitle.innerText = '请选择学生';
            this.els.progress.innerText = '已完成 0 / 0';
            return;
        }

        this.els.mainTitle.innerText = `${currentStudent} · ${currentTask.subject} ${currentTask.content}`;

        let doneCount = studentSubmissions.filter(item => item.taskData && item.taskData.isGraded).length;
        let totalCount = studentSubmissions.length;
        this.els.progress.innerText = `已完成 ${doneCount} / ${totalCount}`;
    },

    // ==========================================
    // 渲染右侧批改面板
    // ==========================================
    renderCorrectPanel() {
        const { currentStudent, currentTask } = this.state;

        this.updateMainHeader();
        // 1. 没有学生 / 没有任务
        if (!currentStudent || !currentTask) {
            this.showCorrectConfigTip('请先选择待批改学生');
            return;
        }
        // 2. 没有批改标签：直接隐藏整块表单
        if (!Array.isArray(appData.homeworkTags) || appData.homeworkTags.length === 0) {
            this.showCorrectConfigTip('暂未设置批改标签，无法批改作业');
            return;
        }
        // 3. 有批改标签，恢复表单
        this.hideCorrectConfigTip();
        // 4. 读取当前学生记录并回显
        const record = this.getCurrentSubmissionRecord();
        this.fillCurrentEditData(record);
        // 5. 渲染评级标签 / 快捷短语
        this.renderLevelTags();
        this.renderQuickRemarks();
        // 6. 回显备注
        this.els.textarea.value = this.state.currentEditData.remark || '';
    },

    renderEmptyState(key) {
        const cfg = EmptyStates.configs[key] || EmptyStates.configs._default;
        this.els.subjectList.innerHTML = EmptyStates.renderSidebar(cfg.title);
        this.els.stuList.innerHTML = '';
        this.state.currentTask = null;
        this.state.currentStudent = '';
        this.state.studentSubmissions = [];
        this.state.currentEditData = { tag: '', remark: '' };

        this.els.mainTitle.innerText = '暂无待批改作业';
        this.els.progress.innerText = '已完成 0 / 0';
        this.els.formArea.style.display = 'none';
        let tipEl = document.getElementById('correctTaskConfigTip');
        if (!tipEl) {
            tipEl = document.createElement('div');
            tipEl.id = 'correctTaskConfigTip';
            this.els.mainPanel.appendChild(tipEl);
        }
        tipEl.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0';
        tipEl.innerHTML = EmptyStates.renderCard(cfg);
    },

    // ==========================================
    // 保存批改数据
    // ==========================================
    saveCorrectData() {
        const { currentClass, currentDate, currentStudent, currentTask, currentEditData } = this.state;
        
        if (!currentClass || !currentDate || !currentStudent || !currentTask || !currentEditData.tag) {
            alert("请先选择班级、日期、学生并选择评级标签");
            return false;
        }

        // 获取年月用于 submissions 结构
        const monthStr = currentDate.substring(0, 7);
        
        // 确保 submissions 结构存在
        if (!appData.submissions[currentClass]) appData.submissions[currentClass] = {};
        if (!appData.submissions[currentClass][monthStr]) appData.submissions[currentClass][monthStr] = {};
        if (!appData.submissions[currentClass][monthStr][currentDate]) appData.submissions[currentClass][monthStr][currentDate] = {};
        if (!appData.submissions[currentClass][monthStr][currentDate][currentStudent]) {
            appData.submissions[currentClass][monthStr][currentDate][currentStudent] = [];
        }

        // 检查是否需要重做
        const isRewritten = appData.redoRecords[currentClass]?.[monthStr]?.[currentDate]?.[currentStudent]?.some(r => 
            r.subject === currentTask.subject && r.content === currentTask.content
        );
        if (isRewritten) {
            alert("该学生已重做该作业，请先查看重做记录");
            return false;
        }

        // 查找对应的作业记录
        const studentTasks = appData.submissions[currentClass][monthStr][currentDate][currentStudent];
        const targetTaskIndex = studentTasks.findIndex(t => 
            t.subject === currentTask.subject && t.content === currentTask.content
        );

        if (targetTaskIndex === -1) {
            alert("未找到该学生的作业记录");
            return false;
        }

        // 更新批改信息
        studentTasks[targetTaskIndex].tag = currentEditData.tag;
        studentTasks[targetTaskIndex].remark = currentEditData.remark || "";

        studentTasks[targetTaskIndex].isGraded = true;
        studentTasks[targetTaskIndex].remarkTime = new Date().toLocaleString('zh-CN', { hour12: false });

        // 保存到 localStorage
        logicUtils.saveData();
        logicUtils.showToastHTML(`<div class="cm-toast-title">${currentStudent} 的作业批改已保存</div>`);
        // 更新本地状态中的 studentSubmissions
        const updatedItem = this.state.studentSubmissions.find(item => item.studentName === currentStudent);
        if (updatedItem) {
            updatedItem.taskData.tag = currentEditData.tag;
            updatedItem.taskData.remark = currentEditData.remark || "";
            updatedItem.taskData.isGraded = true;
            updatedItem.taskData.remarkTime = studentTasks[targetTaskIndex].remarkTime;
        }

        return true;
    },

    // ==========================================
    // 获取下一个学生
    // ==========================================
    getNextStudent() {
        const { studentSubmissions, currentStudent } = this.state;
        
        if (studentSubmissions.length === 0) return null;
        
        const currentIndex = studentSubmissions.findIndex(item => item.studentName === currentStudent);
        if (currentIndex === -1 || currentIndex === studentSubmissions.length - 1) {
            return null; // 当前学生不在列表中或是最后一个
        }
        
        return studentSubmissions[currentIndex + 1].studentName;
    },
};