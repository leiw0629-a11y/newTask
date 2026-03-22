window.logicStuList = {

    state: {
		_timeRangeMode: 'week',
        _customStartDate: null,
        _customEndDate: null,
	},

    get els() {
        return {
            stuList : document.getElementById('stuList'),
            stuListTimeBtn : document.getElementById('stuListTimeBtn'),
            stuListTimeMenu : document.getElementById('stuListTimeMenu'),
            stuListCustomDate : document.getElementById('stuListCustomDate'),
            stuListCustomDateConfirm : document.getElementById('stuListCustomDateConfirm'),
            stuListSearchInput : document.getElementById('stuListSearchInput'),
            stuListSearchClear : document.getElementById('stuListSearchClear'),
            stuListTableContainer : document.getElementById('stuListTableContainer'),
            stuListTable : document.getElementById('stuListTable'),
            stuListTableHead : document.getElementById('stuListTableHead'),
            stuListTableBody : document.getElementById('stuListTableBody')
        };
    },
	
    init() {
        // 调用类内部的其他方法时，前面必须加 'this.'
        if (appData.container && window.AppTemplates && window.AppTemplates.stuList) {
            appData.container.innerHTML = window.AppTemplates.stuList;
            // 判断班级是否为空，为空则显示logicUtils.renderEmptyState('noClassStuList');
            if (!appData.classes || appData.classes.length === 0) {
                this.renderEmptyState('noClassStuList');
                return;
            }
            // 恢复<div class="table-container" id="stuListTableContainer">的样式


            // 渲染学生列表
            this.renderStudentList();
            // 绑定时间选择器
            logicUtils.bindTimeDropdown({
                btnId: 'stuListTimeBtn',
                menuId: 'stuListTimeMenu',
                customAreaId: 'stuListCustomDate',
                confirmBtnId: 'stuListCustomDateConfirm',
                onPresetChange: (val) => this.handleStuListTimePreset(val),
                onCustomDateConfirm: () => this.handleStuListCustomDateConfirm()
            });
            // 绑定搜索框事件
            this.bindSearchEvents();
            
            console.log("✅ 作业总览渲染成功！");
        } else {
            console.error("❌ 渲染失败：未找到容器或模板！");
        }
		logicUtils.showToastHTML(`
				<div class="cm-toast-title">新建全局活动成功！</div>
				<div class="cm-toast-sub">已同步至当前所有激活的班级系统</div>
			`);
    },

    // 渲染学生列表
    renderStudentList() {
        this.renderTableHead();
        
        const className = logicUtils.getCurrentClass();
        if (!className) {
            if (this.els.stuListTableBody) this.els.stuListTableBody.innerHTML = '';
            return;
        }
        
        // 第二步：该班学生
        const students = this.getStudentsByClass(className);

        if (!students || students.length === 0) {
            this.els.stuListTableBody.innerHTML = '...暂无数据...';
            return;
        }
        
        // 第三步：日期范围 + 作业设置 + 提交记录
        const { startDate, endDate } = this.getStuListDateRange();
        const assignments = this.getAssignmentRecords(className, startDate, endDate);
        const submissions = this.getSubmissionRecords(className, startDate, endDate);
        const redoRecords = this.getRedoRecords(className, startDate, endDate);

        const statsList = this.buildStudentStatsList(students, assignments, submissions, redoRecords);
        statsList.sort((a, b) => b.missing - a.missing);  // 缺交次数倒序
        this.renderTableBody(statsList);
        this.updateToolbarLabels(className, startDate, endDate); // 更新工具栏的班级名和日期范围显示
    },

    // 渲染表头（根据 homeworkTags.isShow 动态生成标签列）
    renderTableHead() {
        const headEl = this.els.stuListTableHead;
        if (!headEl) return;
        
        // 1. 固定列 HTML（学生 ~ 完成度）
        const fixedStart = `
            <th style="border-radius: 8px 0 0 8px; min-width: 80px;">学生</th>
            <th>作业总数</th>
            <th>已交次数</th>
            <th>补交次数</th>
            <th>缺交</th>
            <th>完成度</th>`;
        
        // 2. 标签列：从 homeworkTags 中取 isShow 为 true 的
        const tags = appData.homeworkTags || [];
        const visibleTags = tags.filter(t => t.isShow === true);
        const tagHeaders = visibleTags.map(t => `<th>${t.name}</th>`).join('');
        
        // 3. 需重写/已重写：仅当存在 requireRedo 为 true 的标签时显示
        const hasVisibleRedoTag = tags.some(t => t.requireRedo === true && t.isShow === true);
        const redoHeaders = hasVisibleRedoTag ? '<th>已重写</th>' : '';
        
        // 4. 详情列
        const detailHeader = '<th style="border-radius: 0 8px 8px 0;">详情</th>';
        
        headEl.innerHTML = fixedStart + tagHeaders + redoHeaders + detailHeader;
    },

    /**
     * 获取当前学生列表的日期范围
     * @returns {{ startDate: string, endDate: string }} 如 { startDate: "2026-03-16", endDate: "2026-03-22" }
     */
    getStuListDateRange() {
        const today = new Date();
        const fmt = (d) => d.toISOString().slice(0, 10);  // YYYY-MM-DD
        
        if (this.state._timeRangeMode === 'custom' && this.state._customStartDate && this.state._customEndDate) {
            return { startDate: this.state._customStartDate, endDate: this.state._customEndDate };
        }
        
        const endDate = new Date(today);
        let startDate = new Date(today);
        if (this.state._timeRangeMode === 'week') {
            startDate.setDate(startDate.getDate() - 6);  // 共 7 天
        } else {
            // month：近 30 天
            startDate.setDate(startDate.getDate() - 29);
        }
        
        return { startDate: fmt(startDate), endDate: fmt(endDate) };
    },

    /**
     * 判断 dateStr (YYYY-MM-DD) 是否在 [startDate, endDate] 范围内（含首尾）
     */
    _isDateInRange(dateStr, startDate, endDate) {
        return dateStr >= startDate && dateStr <= endDate;
    },

    /**
     * 第二步：根据班级名称获取该班学生列表
     * @param {string} className - 班级名称
     * @returns {Array<{className:string, studentName:string}>}
     */
    getStudentsByClass(className) {
        if (!className) return [];
        const list = appData.students || [];
        return list.filter(s => (s.className || '').trim() === (className || '').trim());
    },



    /**
     * 第三步：根据班级 + 日期范围，从 submissions 中截取作业提交记录
     * @param {string} className
     * @param {string} startDate - YYYY-MM-DD
     * @param {string} endDate   - YYYY-MM-DD
     * @returns {Object} 结构同 submissions，但只包含日期范围内的数据
     */
    getSubmissionRecords(className, startDate, endDate) {
        if (!className || !startDate || !endDate) return {};
        const classData = appData.submissions[className] || {};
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

    /**
     * 第三步：根据班级 + 日期范围，从 assignments 中截取作业布置记录
     * @param {string} className
     * @param {string} startDate - YYYY-MM-DD
     * @param {string} endDate   - YYYY-MM-DD
     * @returns {Object} 结构同 assignments，但只包含日期范围内的数据
     */
    getAssignmentRecords(className, startDate, endDate) {
        if (!className || !startDate || !endDate) return {};
        const classData = appData.assignments[className] || {};
        const result = {};
        
        for (const [monthStr, monthData] of Object.entries(classData)) {
            if (!monthData || typeof monthData !== 'object') continue;
            for (const [dateStr, dayRecord] of Object.entries(monthData)) {
                if (this._isDateInRange(dateStr, startDate, endDate) && dayRecord) {
                    if (!result[monthStr]) result[monthStr] = {};
                    result[monthStr][dateStr] = dayRecord;
                }
            }
        }
        return result;
    },

    

    /**
     * 根据班级 + 日期范围，从 redoRecords 中截取重做记录
     * @param {string} className
     * @param {string} startDate - YYYY-MM-DD
     * @param {string} endDate   - YYYY-MM-DD
     * @returns {Object} 结构同 redoRecords，但只包含日期范围内的数据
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
    
    handleStuListTimePreset(val) {
        if (val === 'custom') {
            this.state._timeRangeMode = 'custom';
            return;
        }
        this.state._timeRangeMode = val;
        this.state._customStartDate = null;
        this.state._customEndDate = null;
        this.renderStudentList();
    },
    
    handleStuListCustomDateConfirm() {
        if (!logicUtils.validateDateRange('stuListStartDate', 'stuListEndDate')) return;
        
        const startEl = document.getElementById('stuListStartDate');
        const endEl = document.getElementById('stuListEndDate');
        this.state._timeRangeMode = 'custom';
        this.state._customStartDate = (startEl?.value || '').trim();
        this.state._customEndDate = (endEl?.value || '').trim();
        
        this.renderStudentList();
    },

    /**
     * 在提交列表中查找匹配项
     * 有 content 则匹配 subject+content，否则只匹配 subject
     */
    _findSubmission(subList, task) {
        if (!subList || !Array.isArray(subList)) return null;
        const hasContent = !!(task.content && task.content.trim());
        for (const s of subList) {
            if (s.dateStr !== task.dateStr) continue;  // 👈 必须同一天
            const subMatch = s.subject === task.subject;
            const contentMatch = hasContent ? (s.content === task.content) : true;
            if (subMatch && contentMatch) return s;
        }
        return null;
    },

    /**
     * 计算学生的重做统计：按标签分的需重写数 + 已重写总数
     * @returns {{ needRedoByTag: Record<string,number>, rewritten: number }}
     */
    _countRedoForStudent(redoRecords, studentName) {
        const needRedoByTag = {};
        let rewritten = 0;
        for (const [monthStr, monthData] of Object.entries(redoRecords)) {
            if (!monthData || typeof monthData !== 'object') continue;
            for (const [dateStr, dayData] of Object.entries(monthData)) {
                if (!dayData || typeof dayData !== 'object') continue;
                const items = dayData[studentName];
                if (!Array.isArray(items)) continue;
                for (const r of items) {
                    const tagName = (r.tag || '').trim();
                    if (r.isRewritten) {
                        rewritten++;
                    } else {
                        needRedoByTag[tagName] = (needRedoByTag[tagName] || 0) + 1;
                    }
                }
            }
        }
        return { needRedoByTag, rewritten };
    },

    /**
     * 核心：计算每个学生的统计列表
     * @returns {Array} 每个元素 { studentName, className, total, submitted, late, missing, completion, tagCounts, needRedo, rewritten }
     */
    buildStudentStatsList(students, assignments, submissions, redoRecords) {
        const assignmentsFlat = logicUtils.flattenAssignments(assignments);
        const submissionsByStudent = logicUtils.flattenSubmissions(submissions);
        const visibleTags = (appData.homeworkTags || []).filter(t => t.isShow === true);
        const hasRedoTag = (appData.homeworkTags || []).some(t => t.requireRedo === true);

        const totalTasks = assignmentsFlat.length;
        const result = [];

        for (const stu of students) {
            const stuName = (stu.studentName || '').trim();
            const subList = submissionsByStudent[stuName] || [];

            let submitted = 0, late = 0;
            const tagCounts = {};
            visibleTags.forEach(t => { tagCounts[t.name] = 0; });

            for (const task of assignmentsFlat) {
                const found = this._findSubmission(subList, task);
                if (!found) continue;  // 缺交不在这里计，后面用 total - submitted

                submitted++;
                if (found.isLate) late++;
                if (found.tag && tagCounts.hasOwnProperty(found.tag)) {
                    tagCounts[found.tag]++;
                }
            }

            const missing = totalTasks - submitted;
            const completion = totalTasks > 0 ? Math.round((submitted / totalTasks) * 100) : 0;

            let needRedoByTag = {}, rewritten = 0;
            if (hasRedoTag) {
                const redo = this._countRedoForStudent(redoRecords, stuName);
                needRedoByTag = redo.needRedoByTag;
                rewritten = redo.rewritten;
            }

            result.push({
                studentName: stuName,
                className: stu.className,
                total: totalTasks,
                submitted,
                late,
                missing,
                completion,
                tagCounts,
                needRedoByTag,  // 改为按标签
                rewritten
            });
        }

        return result;
    },

        /**
     * 根据 statsList 渲染 tbody，列顺序与表头一致
     */
        renderTableBody(statsList) {
            const tbody = this.els.stuListTableBody;
            if (!tbody) return;
            
            const tags = appData.homeworkTags || [];
            const visibleTags = tags.filter(t => t.isShow === true);
            const hasVisibleRedoTag = tags.some(t => t.requireRedo === true && t.isShow === true);
            
            if (!statsList || statsList.length === 0) {
                tbody.innerHTML = '<tr><td colspan="100" style="text-align:center;padding:40px;color:#999;">暂无数据</td></tr>';
                return;
            }
            
            const escapeAttr = (s) => (s || '').replace(/"/g, '&quot;').replace(/</g, '&lt;');
            
            const rows = statsList.map(item => {
                const stuName = escapeAttr(item.studentName);
                
                // 完成度进度条：100%/高完成度=橙色，未完成=暖灰
                const fillClass = item.completion >= 80 ? 'fill-warning' : 'fill-pending';
                const fillStyle = `width: ${Math.min(100, item.completion)}%;`;
                
                const missingTd = item.missing > 0 
                    ? `<span class="data-pill alert">${item.missing}次</span>` 
                    : '<span style="color:#B0BEC5;">0</span>';
                
                let tagTds = visibleTags.map(t => {
                    // 所有标签（含重做）都用 tagCounts，来自 submissions 的批改记录
                    const n = item.tagCounts[t.name] || 0;
                    const colorClass = (t.color || 'tag-gray').trim();
                    const inner = n > 0
                        ? `<span class="correct_status_capsule ${colorClass}">${n}</span>`
                        : `<span class="correct_status_capsule tag-gray">0</span>`;
                    return `<td>${inner}</td>`;
                }).join('');
                let redoTds = '';
                if (hasVisibleRedoTag) {
                    const rewrittenVal = item.rewritten || 0;
                    const rewrittenInner = rewrittenVal > 0
                        ? `<span class="correct_status_capsule tag-green">${rewrittenVal}</span>`
                        : `<span class="correct_status_capsule tag-gray">0</span>`;
                    redoTds = `<td>${rewrittenInner}</td>`;
                }
                
                return `
                    <tr class="table-row-hover" data-stu-name="${stuName}">
                        <td><div style="font-weight: 800; font-size: 14px;">${escapeAttr(item.studentName)}</div></td>
                        <td><div style="font-weight: bold; color: #6D4C41;">${item.total}</div></td>
                        <td><div style="font-weight: bold; color: #81C784;">${item.submitted}</div></td>
                        <td><div style="font-weight: bold; color: #6D4C41;">${item.late}次</div></td>
                        <td>${missingTd}</td>
                        <td>
                            <div class="mini-progress-wrapper">
                                <div class="mini-progress-track">
                                    <div class="mini-progress-fill ${fillClass}" style="${fillStyle}"></div>
                                </div>
                                <span class="mini-progress-text">${item.completion}%</span>
                            </div>
                        </td>
                        ${tagTds}
                        ${redoTds}
                        <td>
                            <button class="btn-macaron-action" data-stu-name="${stuName}" data-detail-btn>详情</button>
                        </td>
                    </tr>`;
            }).join('');
            
            tbody.innerHTML = rows;
            
            // 事件委托：详情按钮
            tbody.querySelectorAll('[data-detail-btn]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const name = e.target.getAttribute('data-stu-name');
                    if (window.logicStuInfo && typeof logicStuInfo.init === 'function') {
                        logicStuInfo.init(name);
                    }
                });
            });
        },
    
        /**
         * 更新工具栏的班级名和日期范围显示
         */
        updateToolbarLabels(className, startDate, endDate) {
            const clsEl = document.getElementById('stuListClassName');
            const rangeEl = document.getElementById('stuListDateRange');
            if (clsEl) clsEl.textContent = className || '-';
            if (rangeEl && startDate && endDate) {
                const fmt = (s) => {
                    const [y, m, d] = s.split('-');
                    return `${parseInt(m, 10)}月${parseInt(d, 10)}日`;
                };
                rangeEl.textContent = `${fmt(startDate)} ~ ${fmt(endDate)}`;
            }
        },

        /**
         * 渲染空状态（无班级时）
         * @param {string} key - EmptyStates.configs 的键名
         */
        renderEmptyState(key) {
            const cfg = window.EmptyStates?.configs[key] || window.EmptyStates?.configs._default;
            const container = this.els.stuListTableContainer;
            if (container && cfg) {
                container.style.display = 'flex';
                container.style.flexDirection = 'column';
                container.style.alignItems = 'center';
                container.style.justifyContent = 'flex-start';
                container.innerHTML = window.EmptyStates.renderCard(cfg);
            }
        },

        /**
         * 绑定搜索框和清空按钮事件
         */
        bindSearchEvents() {
            const inputEl = this.els.stuListSearchInput;
            const clearEl = this.els.stuListSearchClear;
            if (!inputEl || !clearEl) return;

            // 搜索框：input 事件
            inputEl.addEventListener('input', () => this.filterStudentListBySearch());

            // 清空按钮
            clearEl.addEventListener('click', () => {
                inputEl.value = '';
                inputEl.focus();
                this.filterStudentListBySearch();
            });
        },

        /**
         * 根据搜索框内容过滤学生列表（只改 DOM 显示/隐藏，不重新拉取数据）
         */
        filterStudentListBySearch() {
            const tbody = this.els.stuListTableBody;
            if (!tbody) return;
            
            const keyword = (this.els.stuListSearchInput?.value || '').trim().toLowerCase();
            const rows = tbody.querySelectorAll('tr[data-stu-name]');

            rows.forEach(tr => {
                const stuName = (tr.getAttribute('data-stu-name') || '').toLowerCase();
                const match = !keyword || stuName.includes(keyword);
                tr.style.display = match ? '' : 'none';
            });
            // 在 filterStudentListBySearch 末尾加：
            const clearEl = this.els.stuListSearchClear;
            if (clearEl) clearEl.style.visibility = keyword ? 'visible' : 'hidden';
        }
};