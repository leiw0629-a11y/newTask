function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

window.logicRight = {
    get els() {
        return {
            dateText: document.getElementById('rightDateText'),
            dateInput: document.getElementById('hidden_date_input'),
            alertNum: document.getElementById('rightAlertNum'),
            boxValueDone: document.getElementById('rightBoxValueDone'),
            boxValuePending: document.getElementById('rightBoxValuePending'),
            boardGroup: document.getElementById('rightBoardGroup'),
            previewText: document.getElementById('rightPreviewText'),
            copyBtn: document.getElementById('rightCopyBtn'),
            boardTitle: document.getElementById('rightBoardTitle')
        };
    },

    init() {
        this.bindEvents();
        this.initDatePicker();
        this.refreshData();
    },

    initDatePicker() {
        const inp = this.els.dateInput;
        const txt = this.els.dateText;
        if (!inp || !txt) return;
        const today = new Date().toISOString().slice(0, 10);
        inp.setAttribute('max', today);
        if (!inp.value || inp.value > today || inp.value !== today) inp.value = today;
        this.syncDateText();
    },

    syncDateText() {
        const inp = this.els.dateInput;
        const txt = this.els.dateText;
        if (!inp || !txt) return;
        const val = inp.value || '';
        if (!val) return;
        const parts = val.split('-');
        if (parts.length >= 3) {
            txt.textContent = parseInt(parts[1], 10) + '月' + parseInt(parts[2], 10) + '日';
        }
    },

    bindEvents() {
        const inp = this.els.dateInput;
        const copyBtn = this.els.copyBtn;
        if (!inp || !copyBtn) return;
        inp.removeAttribute('onchange');
        inp.addEventListener('change', () => {
            this.syncDateText();
            this.refreshData();
        });
        copyBtn.addEventListener('click', () => {
            const preview = this.els.previewText;
            if (!preview || !preview.textContent.trim()) {
                if (logicUtils && logicUtils.showToastHTML) logicUtils.showToastHTML('<div class="cm-toast-title">暂无内容可复制</div>');
                return;
            }
            navigator.clipboard.writeText(preview.textContent.trim()).then(() => {
                if (logicUtils && logicUtils.showToastHTML) logicUtils.showToastHTML('<div class="cm-toast-title">已复制到剪贴板</div>');
            }).catch(() => {
                if (logicUtils && logicUtils.showToastHTML) logicUtils.showToastHTML('<div class="cm-toast-title">复制失败</div>');
            });
        });
    },

    getBoardData() {
        const className = logicUtils && logicUtils.getCurrentClass ? logicUtils.getCurrentClass() : null;
        const inp = this.els.dateInput;
        if (!inp) return null;
        const dateStr = (inp.value || '').trim();
        if (!dateStr || !className) return null;

        const monthStr = dateStr.substring(0, 7);
        const classStudents = (appData.students || []).filter(s => s.className === className);
        const classAssignments = (appData.assignments || {})[className] || {};
        const classSubmissions = (appData.submissions || {})[className] || {};
        const dayAssign = (classAssignments[monthStr] || {})[dateStr];
        const daySubs = ((classSubmissions[monthStr] || {})[dateStr] || {});

            // 当天所有作业（用于应收计算，不管 isBatch）
        const allTasks = (dayAssign && dayAssign.dayType === 1 && dayAssign.tasks)
            ? dayAssign.tasks
            : [];
        // 仅需逐个提交的作业（用于缺交统计）
        const tasks = (dayAssign && dayAssign.dayType === 1 && dayAssign.tasks)
            ? dayAssign.tasks.filter(t => t.isBatch === true)
            : [];

        const taskMatchesSubmission = (task, sub) =>
            task.content ? (task.subject === sub.subject && task.content === sub.content) : (task.subject === sub.subject);

        let totalMissing = 0;
        let totalSubmitted = 0;
        const missingList = [];

        classStudents.forEach(stu => {
            const stuSubs = daySubs[stu.studentName] || [];
            const missingTasks = [];
            for (const task of tasks) {
                if (stuSubs.some(sub => taskMatchesSubmission(task, sub))) {
                    totalSubmitted++;
                } else {
                    totalMissing++;
                    missingTasks.push({ subject: task.subject, content: task.content });
                }
            }
            if (missingTasks.length > 0) {
                missingList.push({ studentName: stu.studentName, count: missingTasks.length, tasks: missingTasks });
            }
        });

        return {
            totalMissing,
            totalSubmitted,
            expectedTotal: classStudents.length * allTasks.length,  // 应收 = 科目总数 × 学生数，不管 isBatch
            missingList
        };
    },

    refreshData() {
        const className = logicUtils && logicUtils.getCurrentClass ? logicUtils.getCurrentClass() : null;
        // 班级为空：显示 EmptyStates 提示
        if (!className) {
            if (this.els.alertNum) this.els.alertNum.textContent = '0';
            if (this.els.boxValueDone) this.els.boxValueDone.textContent = '0';
            if (this.els.boxValuePending) this.els.boxValuePending.textContent = '0';
            this.els.boardTitle.textContent = '暂无班级';
            this.renderBoardEmptyState('noClassLate');  // 使用与补交页一致的配置
            return;
        }
        this.els.boardTitle.textContent = className;
        const data = this.getBoardData();
        const { alertNum, boxValueDone, boxValuePending } = this.els;

        if (!data) {
            if (alertNum) alertNum.textContent = '0';
            if (boxValueDone) boxValueDone.textContent = '0';
            if (boxValuePending) boxValuePending.textContent = '0';
            this.renderBoardList([]);
            return;
        }

        if (alertNum) alertNum.textContent = String(data.totalMissing);
        if (boxValueDone) boxValueDone.textContent = String(data.expectedTotal);
        if (boxValuePending) boxValuePending.textContent = String(data.totalSubmitted);
        this.renderBoardList(data.missingList);
    },

    renderBoardList(missingList) {
        const container = this.els.boardGroup;
        if (!container) return;

        // 移除空状态提示，恢复为可显示名单的结构
        container.querySelector('.board-empty-state')?.remove();

        container.querySelectorAll('.board-group').forEach(el => el.remove());
        container.querySelector('.board-empty')?.remove();

        if (!missingList || missingList.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'board-empty';
            empty.style.cssText = 'padding:20px;text-align:center;color:#999;font-size:13px;';
            empty.textContent = '暂无缺交记录';
            container.appendChild(empty);
            return;
        }

        missingList.forEach(item => {
            const group = document.createElement('div');
            group.className = 'board-group';
            const criticalClass = item.count >= 3 ? ' critical' : '';
            const detailRows = item.tasks.map(t =>
                `<div class="detail-row"><span class="subject-tag">${escapeHtml(t.subject)}</span><span class="task-content">${escapeHtml(t.content)}</span></div>`
            ).join('');
            group.innerHTML = `
                <div class="board-item${criticalClass}" onclick="this.parentElement.classList.toggle('is-expanded')">
                    <div class="stu-info"><span class="stu-name">${escapeHtml(item.studentName)}</span></div>
                    <span class="missing-badge">${item.count}次</span>
                </div>
                <div class="board-details">${detailRows}</div>
            `;
            container.appendChild(group);
        });
    },

    /** 班级为空时，显示 EmptyStates 样式的提示 */
    renderBoardEmptyState(key) {
        const container = this.els.boardGroup;
        if (!container || !window.EmptyStates) return;
        
        const cfg = EmptyStates.configs[key] || EmptyStates.configs._default;
        container.innerHTML = `
            <div class="board-section-title">
                <span class="title-accent"></span>
                缺交名单
            </div>
            <div class="board-empty-state">${EmptyStates.renderCard(cfg)}</div>
        `;
    }
};