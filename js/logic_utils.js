window.logicUtils = {
	
	saveData() {
		appData.isDataDirty = true;  // 保存后重置脏标记
		const data = {
			// 基础数据
			containerId: appData.containerId,
			defaultConfig: appData.defaultConfig,
			subject: appData.subject,
			// 标签和评语
			homeworkTags: appData.homeworkTags,
			quickRemarks: appData.quickRemarks,
			// 班级和学生
			classes: appData.classes,
			students: appData.students,
			// 作业相关
			assignments: appData.assignments,
			submissions: appData.submissions,
			// 撤销和奖励
			revokeLog: appData.revokeLog,
			rewardSettings: appData.rewardSettings,
			redoRecords: appData.redoRecords,
			isDataDirty: appData.isDataDirty
		};
		localStorage.setItem('taskManagerData', JSON.stringify(data));
	},
	
	loadData() {
		const taskManagerData = localStorage.getItem('taskManagerData');
		// 加载班级列表
		if (taskManagerData) {
			try {
				const data = JSON.parse(taskManagerData);
				
				// 恢复数据到全局变量
				appData.classes = data.classes || [];
				appData.students = data.students || [];
				appData.subject = data.subject || [];
				appData.homeworkTags = data.homeworkTags || [];
				appData.quickRemarks = data.quickRemarks || [];
				appData.assignments = data.assignments || {};
				appData.submissions = data.submissions || {};
				appData.revokeLog = data.revokeLog || {};
				appData.rewardSettings = data.rewardSettings || {};
				appData.defaultConfig = data.defaultConfig || {};
				appData.redoRecords = data.redoRecords || {};
				this.initMacaronSelect();// 渲染班级下拉框
				logicRight.init();// 渲染右侧页面
				console.log("数据加载成功");
			} catch(e) { 
				console.error("数据解析失败", e); 
			}
		} else {
			console.log("暂无本地数据，使用初始值");
		}
	},

    setActiveButton(buttonId) {
        const container = document.getElementById("buttonList");
        if (!container) return;

        // 清除所有高亮
        const buttons = container.querySelectorAll(".task-btn");
        buttons.forEach(btn => {
            btn.classList.remove("active");
        });

        // 设置当前高亮
        const target = document.getElementById(buttonId);
        if (target) {
            target.classList.add("active");
        }

        // 记录当前页，供班级选择联动时判断
        appData.currentPageId = buttonId || 'btn_overview';
    },

    /**
     * 同步顶部班级选择框：当子页内部选择班级时，调用此函数使顶部下拉框显示一致
     * @param {string} className - 要同步显示的班级名称
     */
    syncTopClassSelect(className) {
        if (!className) return;
        const trigger = document.getElementById('classSelectTrigger');
        const optionsContainer = document.getElementById('classSelectOptions');
        if (!trigger || !optionsContainer) return;

        const textDisplay = trigger.querySelector('.macaron-select-text');
        if (textDisplay) textDisplay.textContent = className;

        const options = optionsContainer.querySelectorAll('.macaron-option');
        options.forEach(opt => {
            opt.classList.toggle('active', opt.dataset.value === className);
        });
    },

    /**
     * 班级选择变化时的联动刷新：根据当前展示的子页，调用对应模块的刷新方法
     * 基础设置页不联动，其他页均刷新
     */
    onClassSelectChange() {
        const pageId = appData.currentPageId;
        if (pageId === 'btn_basic_settings') return; // 基础设置不联动

        const refreshMap = {
            btn_overview: () => window.logicStuList && logicStuList.init(),
            btn_submit_task: () => window.logicSubmitTask && logicSubmitTask.render && logicSubmitTask.render(),
            btn_late_task: () => window.logicLateTask && logicLateTask.init(),
            btn_undo_task: () => window.logicUndoTask && logicUndoTask.init(),
            btn_undo_log: () => window.logicUndoLog && logicUndoLog.init(),
            btn_correct_task: () => window.logicCorrectTask && logicCorrectTask.init && logicCorrectTask.init(),
            btn_correct_log: () => window.logicCorrectLog && logicCorrectLog.init && logicCorrectLog.init(),
            btn_class_settings: () => window.logicClassManage && logicClassManage.init(),
			btn_task_chart: () => window.logicTaskChart && logicTaskChart.loadData(),
            btn_homework_settings: () => {
                if (window.logicHwcal) {
                    const cls = logicUtils.getCurrentClass() || (appData.classes[0] && appData.classes[0].className);
                    if (cls) {
                        logicHwcal.state.currentClass = cls;
                        logicHwcal.left.renderClassList();
                        logicHwcal.left.renderMonthDropdown();
                        logicHwcal.center.renderCalendarGrid();
                        logicHwcal.right.renderSettingsPanel(logicHwcal.state.currentSelectedDate);
                    }
                }
            },
            btn_reward_settings: () => window.logicRewardConfig && logicRewardConfig.init(),
            btn_reward_log: () => window.logicRewardLog && logicRewardLog.init()
        };
		// 右侧面板始终随班级联动
		if (window.logicRight && logicRight.refreshData) logicRight.refreshData();

        const refreshFn = refreshMap[pageId];
        if (typeof refreshFn === 'function') refreshFn();
    },

	initMacaronSelect() {
		const wrapper = document.getElementById('classSelectWrapper');
		const trigger = document.getElementById('classSelectTrigger');
		const optionsContainer = document.getElementById('classSelectOptions');
		const textDisplay = trigger.querySelector('.macaron-select-text');

		if (!wrapper || !trigger || !optionsContainer) return;

		// 1. 动态填充班级数据
		const classes = appData.classes || [];
		if (classes.length === 0) {
			textDisplay.textContent = "暂无班级";
			optionsContainer.innerHTML = '';
			wrapper.style.pointerEvents = 'none'; // 没班级，封锁点击
			return;
		}

		// 🌟 核心修复：有了数据，一定要把点击权限还给它！
		wrapper.style.pointerEvents = 'auto'; 

		// 判断当前显示的文字在不在最新的班级列表里，不在就默认选第一个
		let currentText = textDisplay.textContent.trim();
		let isValid = classes.some(c => c.className === currentText);
		if (!isValid) {
			currentText = classes[0].className;
			textDisplay.textContent = currentText;
		}

		// 渲染 DOM
		optionsContainer.innerHTML = classes.map((c) => 
			`<li class="macaron-option ${c.className === currentText ? 'active' : ''}" data-value="${c.className}">${c.className}</li>`
		).join('');

		// 2. 绑定事件 (🌟核心修复：加锁，确保这一辈子只绑定一次事件)
		if (!appData.isMacaronEventBound) {
			
			// 点击展开/收起
			trigger.addEventListener('click', function(e) {
				e.stopPropagation(); 
				wrapper.classList.toggle('open');
				console.log("点击了下拉框，当前状态:", wrapper.classList.contains('open') ? "展开" : "收起");
			});

			// 点击选项 (事件委托)
			optionsContainer.addEventListener('click', function(e) {
				const option = e.target.closest('.macaron-option');
				if (!option) return;

				e.stopPropagation();
				
				// 替换文字
				textDisplay.textContent = option.textContent;
				
				// 切换 active 高亮
				const allOptions = optionsContainer.querySelectorAll('.macaron-option');
				allOptions.forEach(opt => opt.classList.remove('active'));
				option.classList.add('active');
				
				// 收起下拉框
				wrapper.classList.remove('open');
				
				console.log("选中的班级是:", option.dataset.value);

				// 联动刷新当前子页（基础设置除外）
				logicUtils.onClassSelectChange();
			});

			// 点击空白处收起
			document.addEventListener('click', function(e) {
				// 如果点击的地方不在 wrapper 里面，就关掉它
				if (!wrapper.contains(e.target)) {
					wrapper.classList.remove('open');
				}
			});

			// 把锁关上
			appData.isMacaronEventBound = true;
		}
	},
	
	showToastHTML(html, duration = 2000) {
		const toast = document.getElementById('cm-toast');
		if (!toast) {
			console.warn('找不到 #cm-toast');
			return;
		}

		const body = toast.querySelector('.cm-toast-body');
		if (body) body.innerHTML = html;

		// 每次调用都先清空之前的定时器
		clearTimeout(toast.__timer);
		
		// 1. 先将元素显示出来（此时还是透明的，因为 .show 还没加）
		toast.style.display = 'flex';     
		
		// 2. 💡 核心修复：加一个微小的延迟，强制浏览器重绘后再加动画 class
		setTimeout(() => {
			toast.classList.add('show');     
		}, 10);

		// 只有当 duration 大于 0 时，才设置自动关闭
		if (duration > 0) {
			toast.__timer = setTimeout(() => {
				toast.classList.remove('show');
				
				setTimeout(() => (toast.style.display = 'none'), 300); 
			}, duration);
		}
	},
	
	 /* 获取当前选中的班级名称
	 * @returns {string|null} - 返回班级名称，如果未选中则返回 null
	 */
	getCurrentClass() {
		// 1. 安全获取 DOM 节点
		const textEl = document.querySelector('#classSelectTrigger .macaron-select-text');
		
		// 2. 节点不存在的容错处理 (比如有些页面根本没引入顶部栏)
		if (!textEl) {
			// 可以选择注释掉这行 log，只是开发时方便排错
			// console.warn('⚠️ Utils: 当前页面未找到班级下拉框'); 
			return null;
		}

		// 3. 提取文本并去除前后可能存在的首尾空格
		const className = textEl.textContent.trim();
		
		// 4. 防呆判断：如果文本是空的，或者是空状态的占位符，统一视作没选中
		if (!className || className === '暂无班级' || className === '请选择班级') {
			return null;
		}

		return className;
	},

	/**
	 * 获取允许操作的有效作业日期列表 (通用)
	 * @param {String} className - 班级名称
	 * @param {Number} maxDays - 最大允许天数 (如 appData.defaultConfig.maxMakeupDays)
	 * @returns {Array} - 返回降序排列的日期数组，例如：["2026-03-19", "2026-03-18", "2026-03-15"]
	 */
	getValidActionDates(className, maxDays) {
        let classAssignments = appData.assignments[className] || {};
        let validDates = [];
        let count = 0;
        
        // 核心修正：永远以现实生活中的“今天”作为倒推基准
        let currentDate = new Date(); 
        
        // 加个安全锁，最多往前找100天，防死循环
        let loopCount = 0;

        while (count < maxDays && loopCount < 100) {
            loopCount++;
            
            // 拼出 YYYY-MM 和 YYYY-MM-DD
            let y = currentDate.getFullYear();
            let m = String(currentDate.getMonth() + 1).padStart(2, '0');
            let d = String(currentDate.getDate()).padStart(2, '0');
            let monthStr = `${y}-${m}`;
            let dateStr = `${y}-${m}-${d}`;
            
            let dayRecord = classAssignments[monthStr] && classAssignments[monthStr][dateStr];
            
            // 1. 判断这一天是不是“作业日” (如果系统明确记录了 0 就听系统的，否则默认跳过周六周日)
            let isWorkDay = true;
            if (dayRecord && dayRecord.dayType !== undefined) {
                isWorkDay = (dayRecord.dayType === 1);
            } else {
                let dayOfWeek = currentDate.getDay();
                isWorkDay = (dayOfWeek !== 0 && dayOfWeek !== 6);
            }

            // 2. 如果是作业日，开始计算逻辑
            if (isWorkDay) {
                // 重点：只要是作业日，就算作消耗了一天期限
                count++;
                
                // 在消耗期限的这一天里，如果真布置了作业，才把它算作有效数据
                if (dayRecord && dayRecord.tasks && dayRecord.tasks.length > 0) {
                    validDates.push(dateStr);
                }
            }
            // (如果是休息日，这里啥也不做，count不增加，完美实现“跳过不计数”)
            
            // 3. 日期物理倒退1天，进入下一轮循环检查
            currentDate.setDate(currentDate.getDate() - 1);
        }
        
        return validDates;
    },

	// 1. 渲染班级下拉列表 HTML
    renderClassMenuHTML(classesArray, currentClassName) {
        let htmlStr = "";
        if (!classesArray || classesArray.length === 0) {
            return `<div class="fusion_item">暂无班级数据</div>`;
        }
        
        classesArray.forEach(cls => {
            let isActive = cls.className === currentClassName ? "active" : "";
            // 生成 HTML 字符串，不在这里绑事件，走外部的事件委托
            htmlStr += `<div class="fusion_item ${isActive}">${cls.className}</div>`;
        });
        
        return htmlStr;
    },

	// 渲染班级列表
	buildClassListHTML() {
		return appData.classes.map(cls => {
            return `<div class="common_class_item" data-classname="${cls.className}">${cls.className}</div>`;
        }).join('');
	},

	/**
	 * 通用：校验自定义日期范围（作业总览、报表等共用）
	 * @param {HTMLInputElement|string} startInput - 开始日期 input 元素或 id
	 * @param {HTMLInputElement|string} endInput - 结束日期 input 元素或 id
	 * @returns {boolean} - 通过返回 true，否则 alert 后返回 false
	 */
	validateDateRange(startInput, endInput) {
		const startEl = typeof startInput === 'string' ? document.getElementById(startInput) : startInput;
		const endEl = typeof endInput === 'string' ? document.getElementById(endInput) : endInput;
		if (!startEl || !endEl) return false;

		const startVal = (startEl.value || '').trim();
		const endVal = (endEl.value || '').trim();

		if (!startVal || !endVal) {
			alert('请选择开始和结束日期');
			return false;
		}

		const startDate = new Date(startVal);
		const endDate = new Date(endVal);

		if (startDate > endDate) {
			alert('开始时间不能晚于结束时间');
			return false;
		}

		const diffTime = endDate - startDate;
		const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
		if (diffDays > 180) {
			alert('时间跨度不能超过 180 天');
			return false;
		}

		return true;
	},

	/**
	 * 通用：时间下拉框事件绑定（作业总览、报表等共用）
	 * @param {Object} opts - 配置
	 * @param {string} opts.btnId - 触发按钮 id
	 * @param {string} opts.menuId - 下拉菜单 id
	 * @param {string} opts.customAreaId - 自定义日期浮层 id
	 * @param {string} [opts.confirmBtnId] - 确定按钮 id（不传则用 customAreaId 内第一个 .custom-date-confirm）
	 * @param {Object} [opts.labels] - 按钮文案映射，默认 { all, week, month }
	 * @param {Function} opts.onPresetChange - 预设时间切换回调 (val: 'all'|'week'|'month')
	 * @param {Function} opts.onCustomDateConfirm - 自定义日期确定回调
	 */
	bindTimeDropdown(opts) {
		const { btnId, menuId, customAreaId, confirmBtnId, onPresetChange, onCustomDateConfirm } = opts;
		const labels = opts.labels || { all: '🕒 全部时间', week: '📅 近一周', month: '🌙 近一月' };

		const btn = document.getElementById(btnId);
		const menu = document.getElementById(menuId);
		const customArea = document.getElementById(customAreaId);
		const confirmBtn = confirmBtnId ? document.getElementById(confirmBtnId) : customArea?.querySelector('.custom-date-confirm');
		const menuItems = menu ? menu.querySelectorAll('.time-menu-item') : [];
		const wrapper = btn?.closest('.dropdown-wrapper');

		if (!btn || !menu || !customArea) return;
		// 日期输入：点击整个 input 任意位置即打开原生日期选择器
		customArea.querySelectorAll('input[type="date"]').forEach(inp => {
			inp.addEventListener('click', () => inp.showPicker?.());
		});

		// 按钮：切换菜单显隐
		btn.addEventListener('click', (e) => {
			e.stopPropagation();
			btn.classList.toggle('active');
			menu.classList.toggle('show');
			if (menu.classList.contains('show')) {
				customArea.classList.remove('show');
			}
		});

		// 菜单项点击
		menuItems.forEach((item) => {
			item.addEventListener('click', () => {
				const val = item.getAttribute('data-value');
				if (val === 'custom') {
					menu.classList.remove('show');
					btn.classList.remove('active');
					customArea.classList.add('show');
					// 添加：更新按钮文字为「自定义」
					btn.innerHTML = (opts.labels && opts.labels.custom) || item.textContent.trim();
					// 限制日期选择：只能选今天及以前
					const today = new Date().toISOString().slice(0, 10);
					customArea.querySelectorAll('input[type="date"]').forEach(inp => {
						inp.setAttribute('max', today);
					});
				} else {
					menu.classList.remove('show');
					btn.classList.remove('active');
					customArea.classList.remove('show');
					btn.innerHTML = labels[val] || item.textContent.trim();
					if (typeof onPresetChange === 'function') onPresetChange(val);
				}
			});
		});

		// 自定义日期「确定」
		if (confirmBtn) {
			confirmBtn.addEventListener('click', () => {
				const dateInputs = customArea.querySelectorAll('input[type="date"]');
				const startInput = dateInputs[0];
				const endInput = dateInputs[1];
				if (!logicUtils.validateDateRange(startInput, endInput)) return;
		
				// 删除此行，保留时间选择框显示
				// customArea.classList.remove('show');
				if (typeof onCustomDateConfirm === 'function') onCustomDateConfirm();
			});
		}

		// 点击外部收起
		document.addEventListener('click', (e) => {
			if (wrapper && !wrapper.contains(e.target)) {
				menu.classList.remove('show');
				btn.classList.remove('active');
			}
		});
	},

	/**
	 * 通用：将 assignments 扁平化为数组（仅 isBatch===true）
	 * @param {Object} assignments - getAssignmentRecords 的返回值
	 * @returns {Array<{dateStr:string, subject:string, content:string}>}
	 */
	flattenAssignments(assignments) {
		const list = [];
		if (!assignments || typeof assignments !== 'object') return list;
		for (const [monthStr, monthData] of Object.entries(assignments)) {
			if (!monthData || typeof monthData !== 'object') continue;
			for (const [dateStr, dayRecord] of Object.entries(monthData)) {
				if (!dayRecord || !dayRecord.tasks || dayRecord.dayType !== 1) continue;
				for (const t of dayRecord.tasks) {
					if (t.isBatch !== true) continue;
					list.push({
						dateStr,
						subject: (t.subject || '').trim(),
						content: (t.content || '').trim()
					});
				}
			}
		}
		return list;
	},

	/**
	 * 通用：将 submissions 扁平化按学生分组
	 * @param {Object} submissions - 班级格式 { month: { date: { studentName: [items] } } } 或 单人格式 { month: { date: [items] } }
	 * @param {string} [forStudentName] - 若传入，表示单人格式，dayData 直接为 [items]，用该名作为 key
	 * @returns {Object} { studentName: [{ dateStr, subject, content, isLate, tag, remark, ... }, ...] }
	 */
	flattenSubmissions(submissions) {
		const byStudent = {};
		if (!submissions || typeof submissions !== 'object') return byStudent;
		for (const [monthStr, monthData] of Object.entries(submissions)) {
			if (!monthData || typeof monthData !== 'object') continue;
			for (const [dateStr, dayData] of Object.entries(monthData)) {
				if (!dayData || typeof dayData !== 'object') continue;
				for (const [stuName, items] of Object.entries(dayData)) {
					if (!Array.isArray(items)) continue;
					if (!byStudent[stuName]) byStudent[stuName] = [];
					items.forEach(it => byStudent[stuName].push(this._normalizeSubmissionItem(it, dateStr)));
				}
			}
		}
		return byStudent;
	},

	/** 内部：规范化单条提交记录，保留 remark 等字段供个人详情渲染 */
	_normalizeSubmissionItem(it, dateStr) {
		return {
			dateStr,
			subject: (it.subject || '').trim(),
			content: (it.content || '').trim(),
			isLate: !!it.isLate,
			tag: (it.tag || '').trim(),
			remark: (it.remark || '').trim(),
			submitTime: it.submitTime,
			isGraded: it.isGraded,
			remarkTime: it.remarkTime
		};
	},

};