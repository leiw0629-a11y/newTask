window.AppTemplates.homeworkCalendar = `
    <div class="main-top-bar">
        <h2 class="hwcal_batch_title">
            <span>🗓️</span> 作业日历工作台
        </h2>
        <div style="font-size: 13px; font-weight: bold; color: var(--text-sub);">
            选择日期并设置作业 / 休息日
        </div>
    </div>

    <div id="hwcal_wrapper" class="hwcal_wrapper">

        <!-- 左列：月份导航 -->
        <div class="hwcal_month_panel" style="position: relative;">
            
            <div class="hwcal_panel_header hwcal_dropdown_trigger" id="hwcal_month_trigger" >
                <div class="hwcal_panel_title">
                    <span id="hwcal_month_text">2026年3月</span>
                    <i style="font-size:12px; opacity:0.6; font-style:normal; margin-left:4px;">▼</i>
                </div>
            </div>

            <div class="hwcal_month_dropdown" id="hwcal_month_dropdown">
                <div class="common_class_item active" >2026年3月</div>
            </div>

            <div class="common_class_list" id="hwCLassList">
                <!-- 班级列表内容 -->
            </div>
        </div>

        <!-- 中列：日期格子 -->
        <div class="hwcal_calendar_panel">
            <div class="hwcal_panel_header">
                <div class="hwcal_panel_title">
                    <span><span class="hwcal_current_date" id="hwcalClsTitle">三年一班2026年3月</span>·作业安排</span>
                </div>
                <button id="hwcal_batch_btn" class="hwcal_btn_batch">批量操作</button>
            </div>

            <div class="hwcal_calendar_grid" id="hwcalCalendarGrid">

                <!-- 日历格子内容 -->

            </div>
			<div id="hwcal_batch_toolbar" class="hwcal_batch_toolbar">
				<div class="hwcal_batch_count">
					已选择 <span id="hwcal_batch_count">0</span> 天
				</div>
				<button class="hwcal_batch_btn hwcal_batch_apply" id="hwcalBatchUpdBtn">
					选定修改
				</button>
				<button id="hwcal_batch_exit" class="hwcal_batch_btn hwcal_batch_exit">
					退出批量
				</button>
			</div>
        </div>

        <!-- 右列：设置面板 -->
        <div class="hwcal_setting_panel">
            <div class="hwcal_panel_header">
				<div class="hwcal_panel_title">
					<span><span class="hwcal_current_date" id="hwcalCurrentDate">03-06</span>·作业设置  </span>
				</div>
			</div>

            <div class="hwcal_setting_body" id="hwcalSettingBody">
				<div class="hwcal_mode_group">
					<button class="hwcal_mode_btn hwcal_mode_btn_active" id="taskDayBtn">作业日</button>
					<button class="hwcal_mode_btn" id="freeDayBtn">休息日</button>
				</div>

					<div class="hwcal_subject_scroll_area" id="subjectScrollArea">
						<div class="hwcal_subject_section">

							<div class="hwcal_subject_list">
								
							</div>

						</div>
					</div>
				</div>

            <div class="hwcal_action_footer">
                <button class="hwcal_btn_save" id="hwcalBtnSave">💾 保存设置</button>
            </div>
        </div>
		
    </div>
	
	
`;
