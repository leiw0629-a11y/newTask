// 主页
window.AppTemplates = window.AppTemplates || {};

window.AppTemplates.main = `
<div class="layout-container">
        
        <div class="sidebar panel-base">
			<div class="main-top-bar">
				<div class="macaron-select-wrapper" id="classSelectWrapper">
					<div class="macaron-select-trigger" id="classSelectTrigger">
						<span class="macaron-select-text">四年一班</span>
						<svg class="macaron-select-arrow" viewBox="0 0 24 24" fill="none" stroke="#FF7043" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
							<polyline points="6 9 12 15 18 9"></polyline>
						</svg>
					</div>

					<ul class="macaron-select-options" id="classSelectOptions">
						<li class="macaron-option active" data-value="4-1">四年一班</li>
						<li class="macaron-option" data-value="3-2">三年二班</li>
						<li class="macaron-option" data-value="5-3">五年三班</li>
					</ul>
				</div>
			</div>
			
			<div class="sidebar-menu" id="buttonList">

				<div class="menu-group-title">作业模块</div>

				<div class="task-btn active" id="btn_overview" onclick="logicUtils.setActiveButton('btn_overview'); logicStuList.init()">
					<span class="menu-icon">📊</span>作业总览
				</div>

				<div class="task-btn" id="btn_submit_task" onclick="logicUtils.setActiveButton('btn_submit_task'); logicSubmitTask.init()">
					<span class="menu-icon">📥</span>作业录入
				</div>

				<div class="task-btn" id="btn_late_task" onclick="logicUtils.setActiveButton('btn_late_task'); logicLateTask.init()">
					<span class="menu-icon">⏰</span>作业补交
				</div>

				<div class="task-btn" id="btn_task_chart" onclick="logicUtils.setActiveButton('btn_task_chart'); logicTaskChart.init();">
					<span class="menu-icon">📊</span>作业报表
				</div>

				<div class="task-btn" id="btn_homework_settings" onclick="logicUtils.setActiveButton('btn_homework_settings');logicHwcal.init()">
					<span class="menu-icon">🗓️</span>作业设置
				</div>

				<div class="menu-group-title" style="margin-top: 15px;">撤销模块</div>

				<div class="task-btn" id="btn_undo_task" onclick="logicUtils.setActiveButton('btn_undo_task'); logicUndoTask.init()">
					<span class="menu-icon">↩️</span>撤销作业
				</div>

				<div class="task-btn" id="btn_undo_log" onclick="logicUtils.setActiveButton('btn_undo_log'); logicUndoLog.init()">
					<span class="menu-icon">🧾</span>撤销日志
				</div>


				<div class="menu-group-title" style="margin-top: 15px;">订正模块</div>

				<div class="task-btn" id="btn_correct_task" onclick="logicUtils.setActiveButton('btn_correct_task'); logicCorrectTask.init()">
					<span class="menu-icon">✏️</span>订正作业
				</div>

				<div class="task-btn" id="btn_correct_log" onclick="logicUtils.setActiveButton('btn_correct_log'); logicCorrectLog.init()">
					<span class="menu-icon">📋</span>订正记录
				</div>


				<div class="menu-group-title" style="margin-top: 15px;">设置模块</div>

				<div class="task-btn" id="btn_basic_settings" onclick="logicUtils.setActiveButton('btn_basic_settings');logicSettings.init()">
					<span class="menu-icon">⚙️</span>基础设置
				</div>

				<div class="task-btn" id="btn_class_settings" onclick="logicUtils.setActiveButton('btn_class_settings');logicClassManage.init()">
					<span class="menu-icon">🏫</span>班级设置
				</div>

				

				<div class="task-btn" id="btn_reward_settings" onclick="logicUtils.setActiveButton('btn_reward_settings');logicRewardConfig.init()">
					<span class="menu-icon">🎁</span>奖励设置
				</div>

				<div class="task-btn" id="btn_reward_log" onclick="logicUtils.setActiveButton('btn_reward_log');logicRewardLog.init()">
					<span class="menu-icon">🏆</span>奖励记录
				</div>

			</div>
			
			
			
		</div>

        <div class="main-workspace panel-base" id="workspace_container">
			
        </div>
		
		

        <div class="right-panel panel-base" id="rightPanel">
    
    <div class="main-top-bar">
        <div style="display: flex; align-items: center; gap: 10px;">
            <div class="macaron-date-wrapper">
                <span style="font-size: 14px;">📅</span>
                <span class="macaron-date-text" id="rightDateText">3月21日</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="#E65100" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="width: 12px; height: 12px;">
                    <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
                <input type="date" class="macaron-date-input" id="hidden_date_input" value="2026-03-21" onchange="document.getElementById('display_date').innerText = parseInt(this.value.split('-')[1]) + '月' + parseInt(this.value.split('-')[2]) + '日'">
            </div>
            
            <div style="height: 14px; width: 2px; background: #FFCCBC; border-radius: 2px;"></div>
            <h2 style="font-size: 14px; color: var(--text-main); margin: 0; font-weight: 800;" id="rightBoardTitle">暂无班级</h2>
        </div>
    </div>

    <div class="right-fixed-section">
        <div class="alert-card" style="margin-bottom: 10px;">
            <div class="alert-num" id="rightAlertNum">-1</div>
            <div style="font-size: 13px; opacity: 0.9;">累计缺交(人次)</div>
        </div>
        
        <div class="correction-grid">
            <div class="correction-box">
                <span class="box-label">应收</span>
                <span class="box-value done" id="rightBoxValueDone"></span>
            </div>
            <div class="correction-box">
                <span class="box-label">已收</span>
                <span class="box-value pending" id="rightBoxValuePending"></span>
            </div>
        </div>
        
        <div class="right-divider"></div>
    </div>
    
    <div class="right-scroll-section" id="rightBoardGroup">
        <div class="board-section-title">
            <span class="title-accent"></span>
            缺交名单
        </div>
		
    </div>

    <div class="action-footer">
        <div class="copy-preview-box">
            <div class="preview-title">
                沟通预览:
            </div>
            <div class="preview-text">
                <span id="rightPreviewText">有需求随时滴滴V：</span>
            </div>
        </div>
        <button class="btn-action-large" id="rightCopyBtn">一键复制并提醒家长</button>
    </div>

</div>

    </div>
`;
