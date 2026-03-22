window.logicTaskChart = {
	
    state: {
		currentClass: '',
		currentStudent: '',
		currentReportType: 'heatmap',
		timePreset: 'week',
		startDate: null,
		endDate: null,
		heatmapChart: null,   // 新增
		lineChart: null       // 新增
	},

	get els() {
		return {
			chatTrigger: document.getElementById('chatClassTrigger'),
			chatMenu: document.getElementById('chatClsMenu'),
			chatTitleClassName: document.getElementById('chatTitleClassName'),
			chatClsTile: document.getElementById('chatClsTile'),
			stuList: document.getElementById('chrtCLassList'),
			reportTabGroup: document.getElementById('reportTabGroup'),
			chatTimeBtn: document.getElementById('chatTimeBtn'),
			chatStartDate: document.getElementById('chatStartDate'),
			chatEndDate: document.getElementById('chatEndDate'),	
			chatContentArea: document.getElementById('chatContentArea'),
			chatTimeMenu: document.getElementById('chatTimeMenu'),
			chatCustomDate: document.getElementById('chatCustomDate'),
			chatCustomDateConfirm: document.getElementById('chatCustomDateConfirm'),
			chatExportBtn : document.getElementById('chatExportBtn'),
			titleEl : document.getElementById('chatTitleClassName'),
			clsTile : document.getElementById('chatClsTile')
		};
	},

	init() {
		// 离开页面时图表 DOM 被销毁，需先释放旧实例，否则再次进入时会在已销毁的 DOM 上绘制
		if (this.state.heatmapChart) {
			this.state.heatmapChart.dispose();
			this.state.heatmapChart = null;
		}
		if (this.state.lineChart) {
			this.state.lineChart.dispose();
			this.state.lineChart = null;
		}
        if (appData.container && window.AppTemplates && window.AppTemplates.taskChat) {
            appData.container.innerHTML = window.AppTemplates.taskChat;
            if (!this._resizeBound) {
                this._resizeBound = true;
                this._resizeHandler = () => {
                    if (this.state.heatmapChart) this.state.heatmapChart.resize();
                    if (this.state.lineChart) this.state.lineChart.resize();
                };
                window.addEventListener('resize', this._resizeHandler);
            }
			
            this.bindEvents();
            this.loadData();
        } else {
            console.error("❌ 报表页面渲染失败：未找到容器或模板！");
        }
    },

	// ==========================================
	// 时间选择事件绑定 (逻辑与老项目 CharthandleTimeChange 一致)
	// ==========================================
	bindEvents() {
		const { chatTrigger, chatMenu } = this.els;
		// 绑定时间选择框事件
		logicUtils.bindTimeDropdown({
            btnId: 'chatTimeBtn',
            menuId: 'chatTimeMenu',
            customAreaId: 'chatCustomDate',
            confirmBtnId: 'chatCustomDateConfirm',
            onPresetChange: (val) => this.handleChatTimePreset(val),
            onCustomDateConfirm: () => this.handleChatCustomDateConfirm()
        });

		// 班级下拉触发
		if (chatTrigger && chatMenu) {
			chatTrigger.addEventListener('click', (e) => this.toggleChatClassDropdown(e));
		}

		// 班级选择（事件委托）
		if (chatMenu) {
			chatMenu.addEventListener('click', (e) => {
				const item = e.target.closest('.fusion_item');
				if (item) this.selectChatClass(item.innerText.trim());
			});
		}

		// 全局点击关闭下拉（若尚未统一处理）
		if (!this._docClickBound) {
			this._docClickBound = true;
			document.addEventListener('click', () => {
				document.querySelectorAll('.fusion_menu').forEach(m => m.classList.remove('show'));
				document.querySelectorAll('.fusion_header_trigger').forEach(t => t.classList.remove('open'));
			});
		}

		// 报表类型切换（事件委托）
		const reportTabGroup = this.els.reportTabGroup;
		if (reportTabGroup && !reportTabGroup._chatTabBound) {
			reportTabGroup._chatTabBound = true;
			reportTabGroup.addEventListener('click', (e) => {
				const tab = e.target.closest('.chat_tab_item');
				if (!tab) return;
				const id = tab.id;
				if (id === 'chatTabHeatmap') {
					this.state.currentReportType = 'heatmap';
					this.switchReport('heatmap', tab);
					this.fetchReportData();
				} else if (id === 'chatTabLine') {
					this.state.currentReportType = 'trend';
					this.switchReport('trend', tab);
					this.fetchReportData();
				}
			});
		}

		const stuList = this.els.stuList;
		if (stuList && !stuList._chatStuBound) {
			stuList._chatStuBound = true;
			stuList.addEventListener('click', (e) => {
				const item = e.target.closest('.common_subject_item');
				if (!item) return;
				stuList.querySelectorAll('.common_subject_item').forEach(el => el.classList.remove('active'));
				item.classList.add('active');
				this.state.currentStudent = item.dataset.stuName || item.innerText.trim();
				this.fetchReportData();
			});
		}

		// 导出报表按钮
		const chatExportBtn = this.els.chatExportBtn;
		if (chatExportBtn && !chatExportBtn._chatExportBound) {
			chatExportBtn._chatExportBound = true;
			chatExportBtn.addEventListener('click', () => this.exportReport());
		}

	},

	loadData() {
		const classes = appData.classes || [];
		if (!classes.length) {
			this.renderEmptyState('noClassChat');
			return;
		}
	
		// 默认班级：优先 getCurrentClass，为空则选第一个
		let currentClass = window.logicUtils ? logicUtils.getCurrentClass() : '';
		if (!currentClass) {
			currentClass = classes[0].className;
		}
	
		// 更新标题
		const { chatTitleClassName, chatClsTile } = this.els;
		if (chatTitleClassName) chatTitleClassName.innerText = currentClass;
		if (chatClsTile) chatClsTile.innerText = currentClass;
	
		// 渲染班级下拉
		if (window.logicUtils?.renderClassMenuHTML) {
			this.els.chatMenu.innerHTML = logicUtils.renderClassMenuHTML(classes, currentClass);
		}
		// 渲染学生列表
		this.renderStudentList(currentClass);
		this.applyClassAndRefresh(currentClass);
	},

	toggleChatClassDropdown(e) {
		e.stopPropagation();
		const menu = document.getElementById('chatClsMenu');
		const trigger = document.getElementById('chatClassTrigger');
		if (!menu || !trigger) return;
		
		const isShow = menu.classList.contains('show');
		document.querySelectorAll('.fusion_menu').forEach(m => m.classList.remove('show'));
		document.querySelectorAll('.fusion_header_trigger').forEach(t => t.classList.remove('open'));
	
		if (!isShow) {
			menu.classList.add('show');
			trigger.classList.add('open');
		}
	},
	
	selectChatClass(className) {
		const { titleEl, clsTile } = this.els;
		if (titleEl) titleEl.innerText = className;
		if (clsTile) clsTile.innerText = className;
	
		if (window.logicUtils?.syncTopClassSelect) {
			logicUtils.syncTopClassSelect(className);
		}
	
		const menu = document.getElementById('chatClsMenu');
		if (menu) {
			menu.querySelectorAll('.fusion_item').forEach(item => {
				item.classList.toggle('active', item.innerText === className);
			});
		}
	
		menu?.classList.remove('show');
		document.getElementById('chatClassTrigger')?.classList.remove('open');
	
		this.renderStudentList(className);
		this.applyClassAndRefresh(className);
	},

	/** 预设时间 (all/week/month) 切换后，留空待实现 */
	handleChatTimePreset(val) {
		this.state.timePreset = val;
		this.state.startDate = null;
		this.state.endDate = null;
		this.fetchReportData();
	},

	/** 自定义日期确定后，留空待实现 */
	handleChatCustomDateConfirm() {
		if (!logicUtils.validateDateRange('chatStartDate', 'chatEndDate')) return;
		const startEl = document.getElementById('chatStartDate');
		const endEl = document.getElementById('chatEndDate');
		this.state.timePreset = 'custom';
		this.state.startDate = startEl?.value ? new Date(startEl.value) : null;
		this.state.endDate = endEl?.value ? new Date(endEl.value) : null;
		this.fetchReportData();
	},
    
    // ==========================================
    // 菜单切换逻辑
    // ==========================================
    switchReport(type, element) {
		const heatmapDom = document.getElementById('chart_heatmap_container');
		const lineDom = document.getElementById('chart_line_container');
		if (!heatmapDom || !lineDom) return;
        const tabs = document.querySelectorAll('#reportTabGroup .chat_tab_item');
        if(!tabs.length) return; 
        
        tabs.forEach(tab => tab.classList.remove('active'));
        element.classList.add('active');
        
        // 控制显示隐藏，并在显示后调用 resize 保证宽度 100% 被正确计算
        if (type === 'heatmap') {
            lineDom.style.display = 'none';
            heatmapDom.style.display = 'block';
            if (this.state.heatmapChart) this.state.heatmapChart.resize();
        } else {
            heatmapDom.style.display = 'none';
            lineDom.style.display = 'block';
            if (this.state.lineChart) this.state.lineChart.resize();
        }
    },

    exportReport() {
        alert("准备截取当前显示的图表...");
    },

	renderEmptyState(key) {
		if (!window.EmptyStates) return;
		const cfg = EmptyStates.configs[key] || EmptyStates.configs._default;
		const stuList = document.getElementById('chrtCLassList');
		const reportTabGroup = document.getElementById('reportTabGroup');
		
		// 只有“无班级”才清空学生列表和报表类型；“无作业数据”时保留
		if (key === 'noClassChat') {
			if (stuList) stuList.innerHTML = EmptyStates.renderSidebar(cfg.sidebarMsg || '请新建班级');
			if (reportTabGroup) reportTabGroup.innerHTML = EmptyStates.renderSidebar(cfg.sidebarMsg || '请新建班级');
		}
	
		const contentArea = document.getElementById('chatContentArea');
		if (contentArea && window.EmptyStates) {
			// 先释放图表实例，因为即将销毁其 DOM
			if (this.state.heatmapChart) {
				this.state.heatmapChart.dispose();
				this.state.heatmapChart = null;
			}
			if (this.state.lineChart) {
				this.state.lineChart.dispose();
				this.state.lineChart = null;
			}
			contentArea.innerHTML = `<div class="chat_content_area" style="display:flex;flex:1;">${EmptyStates.renderCard(cfg)}</div>`;
		}
	},


	renderStudentList(className) {
		
		const stuList = this.els.stuList;
		if (!stuList) return;
		
		const students = (appData.students || []).filter(s => s.className === className);
		if (!students.length) {
			stuList.innerHTML = '<div style="text-align:center;padding:30px 15px;color:var(--text-sub);font-size:13px;">该班级暂无学生</div>';
			return;
		}
		
		stuList.innerHTML = students.map((s, i) => {
			const isActive = i === 0 ? ' active' : '';
			return `<div class="common_subject_item${isActive}" data-stu-name="${s.studentName}">${s.studentName}</div>`;
		}).join('');

	},

	/** 根据 timePreset 计算 startDate、endDate */
	getDateRange() {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		const preset = this.state.timePreset;
		if (preset === 'custom' && this.state.startDate && this.state.endDate) {
			const s = new Date(this.state.startDate);
			const e = new Date(this.state.endDate);
			s.setHours(0, 0, 0, 0);
			e.setHours(0, 0, 0, 0);
			return { startDate: s, endDate: e };
		}
		if (preset === 'month') {
			const start = new Date(today);
			start.setDate(start.getDate() - 29);
			return { startDate: start, endDate: new Date(today) };
		}
		const start = new Date(today);
		start.setDate(start.getDate() - 6);
		return { startDate: start, endDate: new Date(today) };
	},

	/** 获取报表数据：班级、选中学生、报表类型、时间范围 → 拉取并渲染 */
	fetchReportData() {
		const className = this.state.currentClass;
		const studentName = this.state.currentStudent;
		if (!className || !studentName) return;
		const { startDate, endDate } = this.getDateRange();
		
		const effective = this.getEffectiveDateRange(className, startDate, endDate);
		if (!effective) {
			// 班级无作业记录，或与请求范围无交集
			this.renderEmptyState('noData');  // 或类似的空态
			return;
		}
		
		// 有数据时：先恢复图表容器（可能刚从空态切换过来）
		this.restoreChartContainers();
		
		if (this.state.currentReportType === 'heatmap') {
			const dataMap = this.getHeatmapData(className, studentName, effective.startDate, effective.endDate);
			this.renderHeatmap(studentName, effective.startDate, effective.endDate, dataMap);
		} else {
			const chartData = this.getTrendChartData(className, studentName, effective.startDate, effective.endDate);
			this.renderMockLineChart(studentName, effective.startDate, effective.endDate, chartData);
		}
	},

	restoreChartContainers() {
		const contentArea = document.getElementById('chatContentArea');
		const heatmapDom = document.getElementById('chart_heatmap_container');
		if (!heatmapDom && contentArea) {
			// 恢复前先释放旧实例（可能来自被销毁的 DOM）
			if (this.state.heatmapChart) {
				this.state.heatmapChart.dispose();
				this.state.heatmapChart = null;
			}
			if (this.state.lineChart) {
				this.state.lineChart.dispose();
				this.state.lineChart = null;
			}
			const isHeatmap = this.state.currentReportType === 'heatmap';
			contentArea.innerHTML = `
				<div id="chart_heatmap_container" style="width: 100%; ${isHeatmap ? '' : 'display: none;'}"></div>
				<div id="chart_line_container" style="width: 100%; ${isHeatmap ? 'display: none;' : ''}"></div>
			`;
		}
	},

	/** 应用班级切换：更新 state 并拉取报表数据 */
	applyClassAndRefresh(className) {
		this.state.currentClass = className;
		const students = (appData.students || []).filter(s => s.className === className);
		this.state.currentStudent = students[0] ? students[0].studentName : '';
		this.fetchReportData();
	},

	exportReport() {
		const chart = this.state.currentReportType === 'heatmap' ? this.state.heatmapChart : this.state.lineChart;
		if (!chart) {
			alert('暂无图表可导出，请先选择班级和学生');
			return;
		}
		const typeLabel = this.state.currentReportType === 'heatmap' ? '缺勤热点图' : '完成度趋势';
		const name = this.state.currentStudent || '报表';
		const dateStr = new Date().toISOString().slice(0, 10);
		const fileName = `${name}_${typeLabel}_${dateStr}.png`;
	
		const url = chart.getDataURL({
			type: 'png',
			pixelRatio: 2,
			backgroundColor: '#fff'
		});
		const link = document.createElement('a');
		link.href = url;
		link.download = fileName;
		link.click();
	}
	
};
Object.assign(window.logicTaskChart, logicTaskChartData, logicTaskChartRender);