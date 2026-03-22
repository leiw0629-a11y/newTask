window.logicCorrectLog = {
    // ==========================================
    // 状态管理
    // ==========================================
    state: {
        currentClass: "",
        currentDate: "",
        dailyTasks: [],      // 当日有批改记录的作业任务列表
        currentTask: null    // 当前选中的作业任务 {subject, content}
    },

    // ==========================================
    // 统一获取 DOM 元素
    // ==========================================
    get els() {
        return {
            dateSel: document.getElementById('correctLogDateSel'),
            classTrigger: document.getElementById('correctLogClassTrigger'),
            clsName: document.getElementById('correctLogClsName'),
            clsMenu: document.getElementById('correctLogClsMenu'),
            subjectList: document.getElementById('correctLogSubjectList'),
            tableBody: document.getElementById('correctLogTableBody') // 新增右侧表格 DOM
        };
    },

    init() {
        if (appData.container && window.AppTemplates && window.AppTemplates.correctLog) {
            appData.container.innerHTML = window.AppTemplates.correctLog;
            this.bindEvents();
            this.loadData();
        } else {
            console.error("❌ 订正日志渲染失败：未找到容器或模板！");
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

        // 3. 日期变更
        els.dateSel.addEventListener('change', (e) => {
            this.state.currentDate = e.target.value;
            this.loadDailyData();
        });

        // 4. 科目切换 (事件委托)
        els.subjectList.addEventListener('click', (e) => {
            let item = e.target.closest('.common_subject_item');
            if (!item) return;
            
            els.subjectList.querySelector('.active')?.classList.remove('active');
            item.classList.add('active');

            this.state.currentTask = {
                subject: item.dataset.subject,
                content: item.dataset.content
            };
            
            // 触发右侧日志表格渲染
            this.renderLogTable();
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
    // 初始化数据（班级、日期）
    // ==========================================
    loadData() {
        let currentClass = window.logicUtils ? logicUtils.getCurrentClass() : "";
        
        // 需求一：如果没有班级，直接清空左右并提示
        if (!currentClass) {
            this.renderEmptyState('noClassCorrectLog');
            return;
        }
        
        this.state.currentClass = currentClass;
        this.els.clsName.innerText = currentClass;

        if (window.logicUtils && logicUtils.renderClassMenuHTML) {
            this.els.clsMenu.innerHTML = logicUtils.renderClassMenuHTML(appData.classes, currentClass);
        }

        // 初始化日期（默认今天）
        let now = new Date();
        let todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        
        this.state.currentDate = todayStr;
        this.els.dateSel.value = todayStr;
        this.els.dateSel.max = todayStr; 

        this.loadDailyData();
    },

    // ==========================================
    // 需求二：加载当日科目（抓 isGraded 并去重）
    // ==========================================
    loadDailyData() {
        let { currentClass, currentDate } = this.state;
        let monthStr = currentDate.substring(0, 7);

        let dailySubmissions = appData.submissions[currentClass]?.[monthStr]?.[currentDate] || {};
        
        let taskMap = new Map();

        // 遍历提取当日有批改记录的科目与内容
        Object.values(dailySubmissions).forEach(stuTasks => {
            stuTasks.forEach(task => {
                // 放宽判断，只要 isGraded 为真值（不管是 boolean 还是字符串 "true"）就算
                if (task.isGraded) {
                    let contentStr = task.content || "";
                    let key = `${task.subject}_${contentStr}`;
                    if (!taskMap.has(key)) {
                        taskMap.set(key, { subject: task.subject, content: contentStr });
                    }
                }
            });
        });

        this.state.dailyTasks = Array.from(taskMap.values()).sort((a, b) => {
            let subCompare = a.subject.localeCompare(b.subject, 'zh-CN');
            if (subCompare !== 0) return subCompare;
            return a.content.localeCompare(b.content, 'zh-CN');
        });

        if (this.state.dailyTasks.length === 0) {
            this.state.currentTask = null;
            this.renderEmptyState('noCorrectLogToday');
            return;
        }

        let previousTask = this.state.currentTask;
        if (previousTask) {
            let stillExists = this.state.dailyTasks.find(t => t.subject === previousTask.subject && t.content === (previousTask.content || ""));
            this.state.currentTask = stillExists || this.state.dailyTasks[0];
        } else {
            this.state.currentTask = this.state.dailyTasks[0];
        }

        this.renderSubjects();
    },

    // ==========================================
    // 渲染左侧科目列表
    // ==========================================
    renderSubjects() {
        const { dailyTasks, currentTask } = this.state;

        if (!dailyTasks || dailyTasks.length === 0) {
            this.els.subjectList.innerHTML = "";
            return;
        }

        this.els.subjectList.innerHTML = dailyTasks.map(task => {
            let isActive = (currentTask && task.subject === currentTask.subject && task.content === currentTask.content) ? "active" : "";
            // 需求二：当 content 为空的时候只显示 subject
            let displayName = task.content ? `${task.subject} ${task.content}` : task.subject;
            
            return `<div class="common_subject_item ${isActive}" data-subject="${task.subject}" data-content="${task.content}">${displayName}</div>`;
        }).join('');

        // 联动渲染右侧表格
        this.renderLogTable(); 
    },

    // ==========================================
    // 需求三：渲染右侧表格 (精准匹配 global_data.js 数据结构)
    // ==========================================
    renderLogTable() {
        const { currentClass, currentDate, currentTask } = this.state;
        if (!currentTask) return;

        const monthStr = currentDate.substring(0, 7);
        const dailySubmissions = appData.submissions[currentClass]?.[monthStr]?.[currentDate] || {};

        let rowsHTML = '';

        // 遍历找对应的学生作业
        Object.entries(dailySubmissions).forEach(([stuName, stuTasks]) => {
            let matchedTask = stuTasks.find(t => 
                t.subject === currentTask.subject && 
                (t.content || "") === currentTask.content && 
                t.isGraded // 判断是否有被批改过
            );

            if (matchedTask) {
                // 1. 获取评级文本，如果没有则默认 '已阅'
                let levelText = matchedTask.tag || '已阅';
                
                // 2. 根据 tag 去 homeworkTags 找颜色
                let colorClass = 'tag-gray'; // 默认底色
                if (matchedTask.tag && appData.homeworkTags) {
                    let foundTag = appData.homeworkTags.find(ht => ht.name === matchedTask.tag);
                    if (foundTag && foundTag.color) {
                        // 数据中 color 已经是 'tag-green' 这样的格式，直接赋值
                        colorClass = foundTag.color; 
                    }
                }

                let noteText = matchedTask.remark || '-';
                let timeText = matchedTask.remarkTime || matchedTask.remarKTime; 
                
                // 作业内容展示
                let contentDisplay = matchedTask.content || matchedTask.subject;

                rowsHTML += `
                    <div class="correctLog_list_row">
                        <div class="correctLog_list_cell correctLog_col_name">${stuName}</div>
                        <div class="correctLog_list_cell correctLog_col_content">${contentDisplay}</div>
                        <div class="correctLog_list_cell correctLog_col_level">
                            <span class="correct_status_capsule ${colorClass}">${levelText}</span>
                        </div>
                        <div class="correctLog_list_cell correctLog_col_note">${noteText}</div>
                        <div class="correctLog_list_cell correctLog_col_img">
                            <div class="correctLog_img_cell">
                                <span class="correctLog_img_badge">1张</span>
                                <button class="correctLog_img_btn">查看</button>
                            </div>
                        </div>
                        <div class="correctLog_list_cell correctLog_col_time">${timeText}</div>
                    </div>
                `;
            }
        });

        if (!rowsHTML) {
            rowsHTML = `<div style="padding: 40px; text-align: center; color: #999;">该科目暂无批改记录</div>`;
        }

        this.els.tableBody.style.cssText = '';
        this.els.tableBody.innerHTML = rowsHTML;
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
        const items = document.querySelectorAll('#correctLogClsMenu .fusion_item');
        items.forEach(item => {
            if(item.innerText === className) item.classList.add('active');
            else item.classList.remove('active');
        });

        this.els.clsMenu.classList.remove('show');
        this.els.classTrigger.classList.remove('open');
        
        this.loadDailyData();
    },

    renderEmptyState(key) {
        const cfg = EmptyStates.configs[key] || EmptyStates.configs._default;
        if (this.els.subjectList) {
            this.els.subjectList.innerHTML = EmptyStates.renderSidebar(cfg.sidebarMsg || cfg.title);
        }
        if (this.els.tableBody) {
            this.els.tableBody.innerHTML = EmptyStates.renderCard(cfg);
        }
    }
};