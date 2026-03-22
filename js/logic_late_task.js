window.logicLateTask = {
    // 页面内部状态管理，方便左右侧联动切换
    state: {
        currentClass: "",       // 当前班级
        validTaskPool: [],      // 有效作业池：保存期限内的所有作业任务
        missingData: {},        // 缺交记录字典：{ "学生A": [缺交任务1, 缺交任务2], "学生B": [...] }
        selectedStudent: ""     // 当前左侧选中的学生姓名
    },
    
    get els() {
        return {
            lateTaskCount : document.getElementById('lateTaskCount'),
            lateStuList : document.getElementById('lateStuList'),
            isLateStuName : document.getElementById('isLateStuName'),
            isLatePendingNum : document.getElementById('isLate_pending_num'),
            isLateSelectedNum : document.getElementById('isLate_selected_num'),
            isLateAllSelect : document.getElementById('isLateAllSelect'),
            isLateSubmitBtn : document.getElementById('isLateSubmitBtn'),
            isLateTaskList : document.getElementById('isLateTaskList')
        };
    },
	
    init() {
        this.state.selectedStudent = "";
        if (appData.container && window.AppTemplates && window.AppTemplates.lateTask) {
            appData.container.innerHTML = window.AppTemplates.lateTask;
            // 1. 先绑定所有事件 (只绑一次)
            this.bindEvents();
            // 开始执行核心计算逻辑
            this.loadAndCalculateData();
        } else {
            console.error("❌ 渲染失败：未找到容器或模板！");
        }
    },

    // ==========================================
    // 统一的事件绑定中心
    // ==========================================
    bindEvents() {
        let els = this.els;

        // 1. 左侧学生名单点击切换 (事件委托)
        els.lateStuList.addEventListener('click', (e) => {
            let item = e.target.closest('.isLate_stu_item');
            if (!item) return;

            // 如果点的就是当前选中的学生，直接 return 不做多余刷新
            let stuName = item.getAttribute('data-name');
            if (stuName === this.state.selectedStudent) return;

            // 移除旧的 active，给新的加上 active (不用重新渲染整个左侧 DOM)
            let currentActive = els.lateStuList.querySelector('.isLate_active');
            if (currentActive) currentActive.classList.remove('isLate_active');
            item.classList.add('isLate_active');

            // 更新状态并重新渲染右侧
            this.state.selectedStudent = stuName;
            this.renderRightGrid();
        });

        // 2. 右侧卡片点击选中/取消 (事件委托)
        els.isLateTaskList.addEventListener('click', (e) => {
            let card = e.target.closest('.isLate_task_card');
            if (!card) return;

            if (e.target.classList.contains('isLate_btn_single') || e.target.classList.contains('isLate_btn_text') || e.target.closest('.isLate_card_footer')) {
                e.preventDefault(); 
                let index = parseInt(card.querySelector('input').dataset.index);
                this.submitLateTasks([index]); // 传单个元素的数组过去
                return;
            }

            // 否则是点击了卡片主体，切换选中状态
            let checkbox = card.querySelector('input[type="checkbox"]');
            
            // 切换 checkbox 状态并添加/移除高亮样式
            checkbox.checked = !checkbox.checked;
            if (checkbox.checked) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
            // 👇 【重点修改这里】：统计总数和已选数，做双向联动！
            let allCheckboxes = els.isLateTaskList.querySelectorAll('input[type="checkbox"]');
            let checkedBoxes = els.isLateTaskList.querySelectorAll('input[type="checkbox"]:checked');
            
            let totalCount = allCheckboxes.length;
            let selectedCount = checkedBoxes.length;
            
            // 1. 更新上方“已选”数量文本
            els.isLateSelectedNum.innerText = selectedCount;

            // 2. 智能联动右上角的“全选”复选框
            let selectAllInput = els.isLateAllSelect.querySelector('input');
            if (totalCount > 0 && selectedCount === totalCount) {
                // 如果全都手动选上了，全选框自动打勾
                selectAllInput.checked = true;
            } else {
                // 只要有一个没选，全选框就取消打勾
                selectAllInput.checked = false;
            }
        });

        // 3. 全选/取消全选按钮
        els.isLateAllSelect.querySelector('input').addEventListener('change', (e) => {
            let isChecked = e.target.checked;
            let allCards = els.isLateTaskList.querySelectorAll('.isLate_task_card');
            let allCheckboxes = els.isLateTaskList.querySelectorAll('input[type="checkbox"]');

            allCheckboxes.forEach(cb => cb.checked = isChecked);
            allCards.forEach(card => {
                if (isChecked) card.classList.add('active');
                else card.classList.remove('active');
            });

            els.isLateSelectedNum.innerText = isChecked ? allCards.length : 0;
        });

        els.isLateSubmitBtn.addEventListener('click', () => {
            // 找出所有打勾的复选框
            let checkedInputs = els.isLateTaskList.querySelectorAll('input[type="checkbox"]:checked');
            if (checkedInputs.length === 0) {
                if (window.logicUtils) window.logicUtils.showToastHTML(`<div class="cm-toast-title">提示</div><div class="cm-toast-sub">请先勾选需要补交的作业</div>`);
                return;
            }

            // 提取所有打勾的 index 组成数组
            let indices = Array.from(checkedInputs).map(input => parseInt(input.dataset.index));
            
            // 批量提交！
            this.submitLateTasks(indices);
        });
    },

    // ==========================================
    // 第一步 ~ 第四步：计算有效作业并找出缺交名单
    // ==========================================
    loadAndCalculateData() {
        // 1. 获取当前班级 (假设你全局有个 logicUtils)
        // 为了演示，这里做个安全回退，如果取不到则默认用测试班级或空
        let currentClass = logicUtils && logicUtils.getCurrentClass ? logicUtils.getCurrentClass() : "";
        
        if (!currentClass) {
            this.renderEmptyState('noClassLate');
            return;
        }
        this.state.currentClass = currentClass;

        let classAssignments = appData.assignments[currentClass];
        if (!classAssignments) {
            this.renderEmptyState('noHomework');
            return;
        }

        // 【第二步 & 第三步】：计算“有效作业日”边界，提取有效作业池
        let maxDays = appData.defaultConfig.maxMakeupDays || 3; 
        let allValidDates = []; // 用来存所有布置了作业的日期，例如: [{month: "2026-03", date: "2026-03-12", data: {...}}]

        // 遍历提取所有日期
        for (let month in classAssignments) {
            for (let date in classAssignments[month]) {
                let dayRecord = classAssignments[month][date];
                // 只有 dayType === 1 (作业日) 且 包含任务的，才算有效日
                if (dayRecord.dayType === 1 && dayRecord.tasks && dayRecord.tasks.length > 0) {
                    allValidDates.push({ month: month, date: date, tasks: dayRecord.tasks });
                }
            }
        }

        // 按日期从新到旧降序排列 (例如：14号, 13号, 12号)
        allValidDates.sort((a, b) => new Date(b.date) - new Date(a.date));

        // 1. 调用通用函数，获取前 N 天的有效日期数组（时光倒流法）
        // 例如: ["2026-03-19", "2026-03-18", "2026-03-15"]
        this.state.validDateStringList = logicUtils.getValidActionDates(currentClass, maxDays);
        this.state.maxDays = maxDays;
        
        // 2. 扁平化存入有效作业池 (Valid Task Pool)
        this.state.validTaskPool = [];
        
        this.state.validDateStringList.forEach(dateStr => {
            // 从日期字符串 "YYYY-MM-DD" 中提取月份 "YYYY-MM"
            let monthStr = dateStr.substring(0, 7);
            
            // 回到源数据中查找当天的作业记录
            let dayRecord = classAssignments[monthStr] && classAssignments[monthStr][dateStr];
            
            // 如果当天有任务，就推入作业池
            if (dayRecord && dayRecord.tasks) {
                dayRecord.tasks.forEach(task => {
                    this.state.validTaskPool.push({
                        month: monthStr,
                        date: dateStr,
                        subject: task.subject,
                        content: task.content,
                        isBatch: task.isBatch
                    });
                });
            }
        });

        if (this.state.validTaskPool.length === 0) {
            this.renderEmptyState('allSubmitted');
            return;
        }

        // 【第四步】：去比对学生提交记录，找出谁缺了啥
        this.state.missingData = {};
        
        // 找到该班级的所有学生
        let classStudents = appData.students.filter(s => s.className === currentClass);
        let classSubmissions = appData.submissions[currentClass] || {};

        classStudents.forEach(stu => {
            let stuName = stu.studentName;
            let missingList = [];

            // 拿该学生去“有效作业池”里逐个核对
            this.state.validTaskPool.forEach(poolTask => {
                if (poolTask.isBatch === false) {
                    return; 
                }
                // 沿着路径去找：月份 -> 日期 -> 学生名
                let monthData = classSubmissions[poolTask.month] || {};
                let dateData = monthData[poolTask.date] || {};
                let stuSubmissions = dateData[stuName] || []; // 该生这一天的所有提交记录

                // 检查这笔提交记录里，有没有包含当前的 subject 和 content
                let hasSubmitted = stuSubmissions.some(sub => 
                    sub.subject === poolTask.subject && sub.content === poolTask.content
                );

                // 如果没交，就记在小本本上
                if (!hasSubmitted) {
                    missingList.push(poolTask);
                }
            });

            // 如果该学生有缺交记录，才把他加入字典
            if (missingList.length > 0) {
                this.state.missingData[stuName] = missingList;
            }
        });

        // ==========================================
        // 准备渲染视图
        // ==========================================
        let missingStudentNames = Object.keys(this.state.missingData);
        
        if (missingStudentNames.length === 0) {
            this.renderEmptyState('noMissing');
            return;
        }

        // 👇 【核心修改】：如果当前选中的学生还在缺交名单里，就保持选中他；如果他已经补交完了（不在名单里了），就自动选中剩下的第一个人。
        if (!this.state.selectedStudent || !missingStudentNames.includes(this.state.selectedStudent)) {
            this.state.selectedStudent = missingStudentNames[0];
        }

        // 渲染左侧名单和右侧详情
        this.renderLeftSidebar(missingStudentNames);
        this.renderRightGrid();
    },

    // ==========================================
    // 渲染左侧：待补交学生名单
    // ==========================================
    renderLeftSidebar(studentNames) {
        let els = this.els;
        els.lateTaskCount.innerText = studentNames.length;
        
        let htmlStr = "";
        studentNames.forEach(name => {
            // 如果是当前选中的学生，加上 active 类
            let activeClass = (name === this.state.selectedStudent) ? "isLate_active" : "";
            htmlStr += `<div class="isLate_stu_item ${activeClass}" data-name="${name}">${name}</div>`;
        });

        els.lateStuList.innerHTML = htmlStr;
    },

    // ==========================================
    // 【第五步】渲染右侧：该学生的缺交作业 (准备做 Grid 布局)
    // ==========================================
    renderRightGrid() {
        let els = this.els;
        let stuName = this.state.selectedStudent;
        let tasks = this.state.missingData[stuName] || [];
        // 1. 清除内联样式，恢复你在 CSS 里写的 grid 布局
        els.isLateTaskList.style.display = ''; 
        els.isLateTaskList.style.flexDirection = '';

        // 2. 恢复表头中间的统计标签显示
        const targetStats = document.querySelector('.isLate_target_stats');
        if (targetStats) targetStats.style.display = '';
        // 渲染顶部 Header 信息
        els.isLateStuName.innerText = stuName;
        els.isLatePendingNum.innerText = tasks.length;
        els.isLateSelectedNum.innerText = "0"; // 初始选中数为0
        els.isLateAllSelect.style.display = 'flex'; // 恢复显示
        els.isLateSubmitBtn.style.display = 'block';
        els.isLateAllSelect.querySelector('input').checked = false;
        let htmlStr = "";
        tasks.forEach((task, index) => {
            
            let dateIndex = this.state.validDateStringList.indexOf(task.date);
            
            // 2. 根据你的要求：今天(最新, dateIndex为0)的作业算3天
            // 所以公式直接就是 最大天数 - dateIndex
            let daysLeft = this.state.maxDays - dateIndex;
            
            daysLeft = daysLeft > 0 ? daysLeft : 0;
            
            // 3. 处理文案
            let daysLeftText = daysLeft === 0 ? "今天最后期限" : `剩 ${daysLeft} 天补交(含今天)`;
            // 【真实倒计时计算逻辑结束】

            let contentText = task.content ? task.content : "-";

            htmlStr += `
                <label class="isLate_task_card">
                    <div class="isLate_card_header">
                        <input type="checkbox" class="isLate_task_checkbox" data-index="${index}">
                        <span class="isLate_subject_title">${task.subject}</span>
                    </div>
                    
                    <div class="isLate_card_body">
                        <div class="isLate_info_row">
                            <span class="isLate_info_label">倒计时:</span>
                            <span class="isLate_info_value countdown">${daysLeftText}</span>
                        </div>
                        <div class="isLate_info_row">
                            <span class="isLate_info_label">日期:</span>
                            <span class="isLate_info_value">${task.date}</span>
                        </div>
                        <div class="isLate_info_row">
                            <span class="isLate_info_label">内容:</span>
                            <span class="isLate_info_value content">${contentText}</span>
                        </div>
                    </div>
                    
                    <div class="isLate_card_footer">
                        <span class="isLate_btn_text">立即补交</span>
                    </div>
                </label>
            `;
        });

        els.isLateTaskList.innerHTML = htmlStr;
    },

    renderEmptyState(key) {
        const els = this.els;
        const cfg = EmptyStates.configs[key] || EmptyStates.configs._default;

        els.lateTaskCount.innerText = "0";
        els.isLateStuName.innerText = "暂无数据";
        if (els.isLatePendingNum) els.isLatePendingNum.innerText = "0";
        if (els.isLateSelectedNum) els.isLateSelectedNum.innerText = "0";
        if (els.isLateAllSelect) els.isLateAllSelect.style.display = 'none';
        if (els.isLateSubmitBtn) els.isLateSubmitBtn.style.display = 'none';
        const targetStats = document.querySelector('.isLate_target_stats');
        if (targetStats) targetStats.style.display = 'none';

        els.lateStuList.innerHTML = EmptyStates.renderSidebar(cfg.sidebarMsg || '暂无数据');
        els.isLateTaskList.style.display = 'flex';
        els.isLateTaskList.style.flexDirection = 'column';
        els.isLateTaskList.innerHTML = EmptyStates.renderCard(cfg);
    },

    // ==========================================
    // 终极动作：处理补交写入逻辑 (支持单选/多选)
    // ==========================================
    submitLateTasks(taskIndices) {
        if (!taskIndices || taskIndices.length === 0) return;

        let className = this.state.currentClass;
        let stuName = this.state.selectedStudent;
        let allMissingTasks = this.state.missingData[stuName];

        // 1. 生成当前提交时间
        const now = new Date();
        const currentSubmitTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        // 2. 遍历要提交的任务索引，写入数据
        let submitCount = 0;
        taskIndices.forEach(index => {
            let task = allMissingTasks[index];
            if (!task) return;

            let monthStr = task.month;
            let dateStr = task.date;

            // 安全建树 (防止层级不存在报错)
            if (!appData.submissions[className]) appData.submissions[className] = {};
            if (!appData.submissions[className][monthStr]) appData.submissions[className][monthStr] = {};
            if (!appData.submissions[className][monthStr][dateStr]) appData.submissions[className][monthStr][dateStr] = {};
            
            let dateSubmissions = appData.submissions[className][monthStr][dateStr];
            if (!dateSubmissions[stuName]) {
                dateSubmissions[stuName] = [];
            }

            // 防止重复写入
            const alreadySubmitted = dateSubmissions[stuName].some(sub => 
                sub.subject === task.subject && sub.content === task.content
            );

            if (!alreadySubmitted) {
                dateSubmissions[stuName].push({
                    subject: task.subject,
                    content: task.content,
                    submitTime: currentSubmitTime,
                    isLate: true,        // 👈 核心：这里是补交页面，所以 isLate 必须是 true！
                    isGraded: false,
                    tag: "",
                    remark: ""
                });
                submitCount++;
            }
        });

        // 3. 保存
        if (submitCount > 0) {
            logicUtils.saveData();
            // 渲染右侧面板
            logicRight.refreshData();
            // 4. 弹窗提示
            if (logicUtils && logicUtils.showToastHTML) {
                logicUtils.showToastHTML(`
                    <div class="cm-toast-title">补交成功！</div>
                    <div class="cm-toast-sub">${stuName} 成功补交了 ${submitCount} 项作业</div>
                `);
            }

            // 重走数据计算和渲染流程！
            this.loadAndCalculateData();
        }
    }
};