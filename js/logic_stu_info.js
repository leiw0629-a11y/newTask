window.logicStuInfo = {
	
	state: {
		_timeRangeMode: 'week',
		_customStartDate: null,
		_customEndDate: null,
		_currentStudentName: '',
		_assignments: null,   // 当前时间范围内的布置记录（仅 isBatch）
		_submissions: null   // 当前时间范围内的提交记录
	},

    get els() {
        return {
            stuInfoClassName : document.getElementById('stuInfoClassName'),
            stuInfoStudentName : document.getElementById('stuInfoStudentName'),
            stuInfoTimeBtn : document.getElementById('stuInfoTimeBtn'),
            stuInfoTimeRange : document.getElementById('stuInfoTimeRange'),
            stuInfoTotal : document.getElementById('stuInfoTotal'),
            stuInfoMissing : document.getElementById('stuInfoMissing'),
            stuInfoLate : document.getElementById('stuInfoLate'),
            stuInfoTimeMenu : document.getElementById('stuInfoTimeMenu'),
            stuInfoCustomDate : document.getElementById('stuInfoCustomDate'),
            stuInfoStartDate : document.getElementById('stuInfoStartDate'),
            stuInfoEndDate : document.getElementById('stuInfoEndDate'),
            stuInfoCustomDateConfirm : document.getElementById('stuInfoCustomDateConfirm'),
            stuInfoTableBodyToday : document.getElementById('stuInfoTableBodyToday'),
            stuInfoTableBodyHistory : document.getElementById('stuInfoTableBodyHistory'),
            stuInfoTableBodyFix : document.getElementById('stuInfoTableBodyFix'),
            stuInfoBackBtn : document.getElementById('stuInfoBackBtn')
        }
    },

    init(studentName) {
        if (appData.container && window.AppTemplates && window.AppTemplates.stuInfo) {
            appData.container.innerHTML = window.AppTemplates.stuInfo;
            this.state._currentStudentName = (studentName || '').trim();
            this.bindEvents();
            this.fetchStuInfoData();
            const cls = logicUtils?.getCurrentClass?.() || '';
            if (this.els.stuInfoClassName) this.els.stuInfoClassName.textContent = cls;
            if (this.els.stuInfoStudentName) this.els.stuInfoStudentName.textContent = this.state._currentStudentName;
            console.log("✅ 学生详情渲染成功！");
        } else {
            console.error("❌ 渲染失败：未找到容器或模板！");
        }
    },
    
    bindEvents() {
        logicUtils.bindTimeDropdown({
            btnId: 'stuInfoTimeBtn',
            menuId: 'stuInfoTimeMenu',
            customAreaId: 'stuInfoCustomDate',
            confirmBtnId: 'stuInfoCustomDateConfirm',
            onPresetChange: (val) => this.handleStuInfoTimePreset(val),
            onCustomDateConfirm: () => this.handleStuInfoCustomDateConfirm()
        });
        // 返回按钮
        const backBtn = this.els.stuInfoBackBtn;
        if (backBtn) backBtn.addEventListener('click', () => logicStuList.init());
    },

    handleStuInfoTimePreset(val) {
        if (val === 'custom') {
            this.state._timeRangeMode = 'custom';
            return;
        }
        this.state._timeRangeMode = val;
        this.state._customStartDate = null;
        this.state._customEndDate = null;
        this.fetchStuInfoData();
    },

    handleStuInfoCustomDateConfirm() {
        if (!logicUtils.validateDateRange('stuInfoStartDate', 'stuInfoEndDate')) return;
        const startEl = document.getElementById('stuInfoStartDate');
        const endEl = document.getElementById('stuInfoEndDate');
        this.state._timeRangeMode = 'custom';
        this.state._customStartDate = (startEl?.value || '').trim();
        this.state._customEndDate = (endEl?.value || '').trim();
        this.fetchStuInfoData();
    },

    /** 获取日期范围 YYYY-MM-DD */
    getDateRange() {
        const today = new Date();
        const fmt = (d) => d.toISOString().slice(0, 10);
        if (this.state._timeRangeMode === 'custom' && this.state._customStartDate && this.state._customEndDate) {
            return { startDate: this.state._customStartDate, endDate: this.state._customEndDate };
        }
        const endDate = new Date(today);
        let startDate = new Date(today);
        if (this.state._timeRangeMode === 'week') {
            startDate.setDate(startDate.getDate() - 6);
        } else {
            startDate.setDate(startDate.getDate() - 29);
        }
        return { startDate: fmt(startDate), endDate: fmt(endDate) };
    },

    /** 更新顶部日期范围显示（stuInfoTimeRange） */
    updateTimeRangeText() {
        const el = this.els.stuInfoTimeRange;
        if (!el) return;
        const { startDate, endDate } = this.getDateRange();
        const fmt = (s) => {
            const [y, m, d] = (s || '').split('-');
            return m && d ? `${parseInt(m, 10)}月${parseInt(d, 10)}日` : s;
        };
        el.textContent = (this.state._timeRangeMode === 'custom' && startDate && endDate)
            ? `${fmt(startDate)} ~ ${fmt(endDate)}`
            : `${fmt(startDate)} ~ ${fmt(endDate)}`;
    },

    _isDateInRange(dateStr, startDate, endDate) {
        return dateStr >= startDate && dateStr <= endDate;
    },

    /**
     * 获取作业布置记录（仅 isBatch 为 true 的任务）
     * @returns {Object} 结构同 assignments，tasks 已过滤为 isBatch===true
     */
    getAssignmentRecords(className, startDate, endDate) {
        if (!className || !startDate || !endDate) return {};
        const classData = appData.assignments[className] || {};
        const result = {};
        for (const [monthStr, monthData] of Object.entries(classData)) {
            if (!monthData || typeof monthData !== 'object') continue;
            for (const [dateStr, dayRecord] of Object.entries(monthData)) {
                if (!this._isDateInRange(dateStr, startDate, endDate) || !dayRecord) continue;
                const batchTasks = (dayRecord.tasks || []).filter(t => t.isBatch === true);
                if (batchTasks.length > 0 && dayRecord.dayType === 1) {
                    if (!result[monthStr]) result[monthStr] = {};
                    result[monthStr][dateStr] = { ...dayRecord, tasks: batchTasks };
                }
            }
        }
        return result;
    },

    /**
     * 获取该学生的提交记录（个人详情用，不包含班级其他学生）
     * @returns {Object} { "2026-03": { "2026-03-12": [item, ...], ... }, ... }
     */
    getSubmissionRecords(className, studentName, startDate, endDate) {
        if (!className || !studentName || !startDate || !endDate) return {};
        const classData = appData.submissions[className] || {};
        const result = {};
        for (const [monthStr, monthData] of Object.entries(classData)) {
            if (!monthData || typeof monthData !== 'object') continue;
            for (const [dateStr, dayRecords] of Object.entries(monthData)) {
                if (!this._isDateInRange(dateStr, startDate, endDate) || !dayRecords) continue;
                const stuItems = dayRecords[studentName] || [];
                if (stuItems.length > 0) {
                    if (!result[monthStr]) result[monthStr] = {};
                    result[monthStr][dateStr] = { [studentName]: stuItems };
                }
            }
        }
        return result;
    },

    /** 更新顶部统计：作业总数、缺交次数、补交次数 */
    updateStats() {
        const { stuInfoTotal, stuInfoMissing, stuInfoLate } = this.els;
        if (!stuInfoTotal || !stuInfoMissing || !stuInfoLate) return;
        const assignments = this.state._assignments;
        const submissions = this.state._submissions;
        if (!assignments || !submissions) {
            stuInfoTotal.textContent = '0次';
            stuInfoMissing.textContent = '0次';
            stuInfoLate.textContent = '0次';
            return;
        }
        const assignmentsFlat = logicUtils.flattenAssignments(assignments);
        const byStudent = logicUtils.flattenSubmissions(submissions);
        const studentName = this.state._currentStudentName;
        const subList = byStudent[studentName] || [];
        const _findSub = (list, task) => {
            if (!list || !Array.isArray(list)) return null;
            const hasContent = !!(task.content && task.content.trim());
            for (const s of list) {
                if (s.dateStr !== task.dateStr) continue;
                const subMatch = s.subject === task.subject;
                const contentMatch = hasContent ? (s.content === task.content) : true;
                if (subMatch && contentMatch) return s;
            }
            return null;
        };
        let missingCount = 0;
        for (const task of assignmentsFlat) {
            if (!_findSub(subList, task)) missingCount++;
        }
        const lateCount = subList.filter(s => s.isLate).length;
        stuInfoTotal.textContent = `${assignmentsFlat.length}次`;
        stuInfoMissing.textContent = `${missingCount}次`;
        stuInfoLate.textContent = `${lateCount}次`;
    },

    /** 拉取学生详情数据（assignments + submissions） */
    fetchStuInfoData() {
        const className = logicUtils && logicUtils.getCurrentClass ? logicUtils.getCurrentClass() : null;
        const studentName = this.state._currentStudentName;
        if (!className || !studentName) return;
        const { startDate, endDate } = this.getDateRange();
        const assignments = this.getAssignmentRecords(className, startDate, endDate);
        const submissions = this.getSubmissionRecords(className, studentName, startDate, endDate);
        // 数据已取出，可存 state 或直接用于后续渲染
        this.state._assignments = assignments;
        this.state._submissions = submissions;
        this.updateTimeRangeText();
        this.updateStats();
        this.renderTodayMissing();
        this.renderHistoryMissing();
        this.renderSubmittedRecords();
    },

        /**
     * 获取所有缺交列表（今日+历史），含 inMakeupWindow 供补交按钮/已过期判断
     * 遍历 assignments 中 today 及以前的所有作业日，validDates 仅用于判定是否在补交期限内
     */
    getAllMissingTasks() {
        const className = logicUtils?.getCurrentClass?.() || null;
        const studentName = this.state._currentStudentName;
        if (!className || !studentName) return [];
        const today = new Date().toISOString().slice(0, 10);
        const maxMakeupDays = (appData.defaultConfig?.maxMakeupDays ?? 3);
        const validDates = logicUtils?.getValidActionDates?.(className, maxMakeupDays) || [];
        const validSet = new Set(validDates);
        const taskMatch = (task, sub) =>
            (task.content ? (task.subject === sub.subject && task.content === sub.content) : (task.subject === sub.subject));
        const missing = [];
        const classAssign = appData.assignments[className] || {};
        for (const [monthStr, monthData] of Object.entries(classAssign)) {
            if (!monthData || typeof monthData !== 'object') continue;
            for (const [dateStr, dayRecord] of Object.entries(monthData)) {
                if (dateStr > today || !dayRecord || dayRecord.dayType !== 1 || !dayRecord.tasks) continue;
                const batchTasks = dayRecord.tasks.filter(t => t.isBatch === true);
                if (batchTasks.length === 0) continue;
                const stuSubs = ((appData.submissions[className] || {})[monthStr] || {})[dateStr] || {};
                const mySubs = stuSubs[studentName] || [];
                for (const t of batchTasks) {
                    if (!mySubs.some(s => taskMatch(t, s))) {
                        missing.push({
                            dateStr,
                            monthStr,
                            subject: (t.subject || '').trim(),
                            content: (t.content || '').trim(),
                            inMakeupWindow: validSet.has(dateStr)
                        });
                    }
                }
            }
        }
        return missing;
    },

    /** 渲染今日缺交表格 */
    renderTodayMissing() {
        const tbody = this.els.stuInfoTableBodyToday;
        if (!tbody) return;
        const allMissing = this.getAllMissingTasks();
        const today = new Date().toISOString().slice(0, 10);
        const missing = allMissing.filter(t => t.dateStr === today);
        const maxMakeupDays = (appData.defaultConfig?.maxMakeupDays ?? 3);
        const escape = (s) => (s || '').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        if (missing.length === 0) {
            tbody.innerHTML = '<div class="stuinfo_row grid_today" style="grid-column:1/-1;text-align:center;padding:20px;color:#999;">今日无缺交</div>';
            return;
        }
        const showMakeupBtn = maxMakeupDays >= 1;
        tbody.innerHTML = missing.map((task, index) => `
            <div class="stuinfo_row grid_today" data-index="${index}" data-date="${task.dateStr}">
                <div>${escape(task.subject)}</div>
                <div>${escape(task.content) || '-'}</div>
                <div>
                    ${(showMakeupBtn && task.inMakeupWindow) ? `<button class="stuinfo_btn_action stuinfo_btn_makeup" data-index="${index}">补交</button>` : '<span style="color:#999;">不可补交</span>'}
                </div>
            </div>
        `).join('');
        if (showMakeupBtn) {
            tbody.querySelectorAll('.stuinfo_btn_makeup').forEach(btn => {
                btn.addEventListener('click', (e) => this.handleMakeup(e, 'today'));
            });
        }
    },

    /** 补交（今日/历史通用） */
    handleMakeup(e, type) {
        const row = e.target.closest('.stuinfo_row[data-index]');
        if (!row) return;
        const index = parseInt(row.dataset.index, 10);
        const allMissing = this.getAllMissingTasks();
        const today = new Date().toISOString().slice(0, 10);
        const task = type === 'today' ? allMissing.filter(t => t.dateStr === today)[index] : (this.state._historyMissing || [])[index];
        if (!task) return;
        const className = logicUtils?.getCurrentClass?.() || null;
        const studentName = this.state._currentStudentName;
        if (!className || !studentName) return;
        if (!appData.submissions[className]) appData.submissions[className] = {};
        if (!appData.submissions[className][task.monthStr]) appData.submissions[className][task.monthStr] = {};
        if (!appData.submissions[className][task.monthStr][task.dateStr]) appData.submissions[className][task.monthStr][task.dateStr] = {};
        const dateSubs = appData.submissions[className][task.monthStr][task.dateStr];
        if (!dateSubs[studentName]) dateSubs[studentName] = [];
        const exists = dateSubs[studentName].some(s => s.subject === task.subject && s.content === task.content);
        if (!exists) {
            const now = new Date();
            const submitTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            dateSubs[studentName].push({
                subject: task.subject,
                content: task.content,
                submitTime,
                isLate: true,
                isGraded: false,
                tag: '',
                remark: ''
            });
            logicUtils.saveData();
            if (window.logicRight?.refreshData) logicRight.refreshData();
            if (logicUtils?.showToastHTML) logicUtils.showToastHTML('<div class="cm-toast-title">补交成功</div>');
            this.fetchStuInfoData();
        }
    },

    /** 渲染历史缺交表格 */
    renderHistoryMissing() {
        const tbody = this.els.stuInfoTableBodyHistory;
        if (!tbody) return;
        const allMissing = this.getAllMissingTasks();
        const today = new Date().toISOString().slice(0, 10);
        const missing = allMissing.filter(t => t.dateStr !== today).sort((a, b) => b.dateStr.localeCompare(a.dateStr));
        const maxMakeupDays = (appData.defaultConfig?.maxMakeupDays ?? 3);
        const escape = (s) => (s || '').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        const fmtDate = (d) => {
            const [y, m, day] = d.split('-');
            return `${parseInt(m, 10)}-${parseInt(day, 10)}`;
        };
        if (missing.length === 0) {
            tbody.innerHTML = '<div class="stuinfo_row grid_history" style="grid-column:1/-1;text-align:center;padding:20px;color:#999;">暂无历史缺交</div>';
            return;
        }
        this.state._historyMissing = missing;
        tbody.innerHTML = missing.map((task, index) => {
            const showMakeup = (maxMakeupDays >= 1 && task.inMakeupWindow);
            return `
                <div class="stuinfo_row grid_history" data-index="${index}">
                    <div>${fmtDate(task.dateStr)}</div>
                    <div>${escape(task.subject)}</div>
                    <div>${escape(task.content) || '-'}</div>
                    <div>
                        ${showMakeup ? `<button class="stuinfo_btn_action stuinfo_btn_makeup_history" data-index="${index}">补交</button>` : '<span style="color:#999;">已过期</span>'}
                    </div>
                </div>
            `;
        }).join('');
        tbody.querySelectorAll('.stuinfo_btn_makeup_history').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleMakeup(e, 'history'));
        });
    },

    /**
     * 获取重做记录（班级 + 日期范围）
     */
    getRedoRecords(className, startDate, endDate) {
        if (!className || !startDate || !endDate) return {};
        const classData = appData.redoRecords[className] || {};
        const result = {};
        for (const [monthStr, monthData] of Object.entries(classData)) {
            if (!monthData || typeof monthData !== 'object') continue;
            for (const [dateStr, dayRecords] of Object.entries(monthData)) {
                if (this._isDateInRange(dateStr, startDate, endDate) && dayRecords) {
                    if (!result[monthStr]) result[monthStr] = {};
                    result[monthStr][dateStr] = dayRecords;
                }
            }
        }
        return result;
    },

    /** 渲染作业记录表格（已提交的作业） */
    renderSubmittedRecords() {
        const tbody = this.els.stuInfoTableBodyFix;
        if (!tbody) return;
        const className = logicUtils?.getCurrentClass?.() || null;
        const studentName = this.state._currentStudentName;
        if (!className || !studentName) return;
        const { startDate, endDate } = this.getDateRange();
        const submissions = this.state._submissions;
        const redoRecords = this.getRedoRecords(className, startDate, endDate);
        const homeworkTags = appData.homeworkTags || [];
        const byStudent = logicUtils.flattenSubmissions(submissions);
        const list = (byStudent[studentName] || []).sort((a, b) => b.dateStr.localeCompare(a.dateStr));
        const escape = (s) => (s || '').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        const fmtDate = (d) => {
            const [y, m, day] = d.split('-');
            return `${parseInt(m, 10)}-${parseInt(day, 10)}`;
        };
        const tagRequiresRedo = (tagName) => homeworkTags.some(t => t.name === tagName && t.requireRedo === true);
        const findRedoRecord = (dateStr, subject, content, tag) => {
            const monthStr = dateStr.substring(0, 7);
            const dayData = (redoRecords[monthStr] || {})[dateStr] || {};
            const stuItems = dayData[studentName] || [];
            return stuItems.find(r =>
                r.subject === subject && r.content === content && (r.tag || '') === (tag || '')
            );
        };
        if (list.length === 0) {
            tbody.innerHTML = '<div class="stuinfo_row grid_fix" style="grid-column:1/-1;text-align:center;padding:20px;color:#999;">暂无作业记录</div>';
            return;
        }
        this.state._submittedRecords = list;
        tbody.innerHTML = list.map((item, index) => {
            const needRedo = tagRequiresRedo(item.tag);
            const redoRec = needRedo ? findRedoRecord(item.dateStr, item.subject, item.content, item.tag) : null;
            const isRewritten = redoRec ? redoRec.isRewritten === true : false;
            const showSubmitBtn = needRedo && redoRec && !isRewritten;
            return `
                <div class="stuinfo_row grid_fix" data-index="${index}">
                    <div>${fmtDate(item.dateStr)}</div>
                    <div>${escape(item.subject)}</div>
                    <div>${escape(item.content) || '-'}</div>
                    <div>${item.isLate ? '补交' : '正常'}</div>
                    <div>${escape(item.tag) || '-'}</div>
                    <div>${escape(item.remark) || '-'}</div>
                    <div>
                        ${showSubmitBtn ? `<button class="stuinfo_btn_action stuinfo_btn_rewritten" data-index="${index}">提交</button>` : (needRedo && isRewritten ? '<span style="color:#81C784;">已重写</span>' : '-')}
                    </div>
                </div>
            `;
        }).join('');
        tbody.querySelectorAll('.stuinfo_btn_rewritten').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleRewrittenSubmit(e));
        });
    },
    
    /** 提交重写（设置 isRewritten 为 true） */
    handleRewrittenSubmit(e) {
        const row = e.target.closest('.stuinfo_row[data-index]');
        if (!row) return;
        const index = parseInt(row.dataset.index, 10);
        const list = this.state._submittedRecords || [];
        const item = list[index];
        if (!item) return;
        const className = logicUtils?.getCurrentClass?.() || null;
        const studentName = this.state._currentStudentName;
        if (!className || !studentName) return;
        const monthStr = item.dateStr.substring(0, 7);
        if (!appData.redoRecords[className]) appData.redoRecords[className] = {};
        if (!appData.redoRecords[className][monthStr]) appData.redoRecords[className][monthStr] = {};
        if (!appData.redoRecords[className][monthStr][item.dateStr]) appData.redoRecords[className][monthStr][item.dateStr] = {};
        const dateRedos = appData.redoRecords[className][monthStr][item.dateStr];
        if (!dateRedos[studentName]) dateRedos[studentName] = [];
        const rec = dateRedos[studentName].find(r =>
            r.subject === item.subject && r.content === item.content && (r.tag || '') === (item.tag || '')
        );
        if (rec) {
            rec.isRewritten = true;
            const now = new Date();
            rec.acceptDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            logicUtils.saveData();
            if (logicUtils?.showToastHTML) logicUtils.showToastHTML('<div class="cm-toast-title">已标记为重写完成</div>');
            this.renderSubmittedRecords();
        }
    },


};