window.AppTemplates.taskChat = `
    <div class="main-top-bar">
        <div class="chat_title_group">
            <h2 class="chat_page_title">
                <span>🧾<span id="chatClsTile">三年级 1 班</span></span>数据报表
            </h2>
        </div>
        
        <div class="chat_top_actions">
            <div class="dropdown-wrapper">
                <button class="time-dropdown-btn" id="chatTimeBtn">
                    <span>📅</span> 近一周
                </button>
                
                <div class="time-dropdown-menu" id="chatTimeMenu">
                    <div class="time-menu-item" data-value="week">📅 近一周</div>
                    <div class="time-menu-item" data-value="month">🌙 近一月</div>
                    <div class="time-menu-item" data-value="custom">⚙️ 自定义...</div>
                </div>
                <div class="custom-date-popover" id="chatCustomDate">
                    <input type="date" class="custom-date-input" id="chatStartDate" />
                    <span style="color:#FFAB91;">-</span>
                    <input type="date" class="custom-date-input" id="chatEndDate" />
                    <button class="custom-date-confirm" id="chatCustomDateConfirm">确定</button>
                </div>
            </div>
            <button class="common_btn_submit" id="chatExportBtn" >
                导出图表
            </button>
        </div>
    </div>

    <div class="chat_report_wrapper">
        
        <div class="chat_sidebar fusion_sidebar">
            <!-- 融合式下拉头 -->
            <div class="fusion_header_trigger" id="chatClassTrigger">
                <div class="fusion_title_group">
                    <span id="chatTitleClassName">三年级（1）班</span>
                    <i class="fusion_arrow">▼</i>
                </div>
            </div>
            <!-- 班级选择菜单 -->
            <div class="fusion_menu" id="chatClsMenu">
            </div>
            <div class="common_subject_list" id="chrtCLassList">
                <div class="common_subject_item active">张子轩</div>
                <div class="common_subject_item">刘宇航</div>
            </div>
        </div>

        <div class="chat_tabs_sidebar">
            <div class="chat_sidebar_header">报表类型</div>
            <div class="chat_tabs_list" id="reportTabGroup">
                <div class="chat_tab_item active" id="chatTabHeatmap">缺勤热点图</div>
                <div class="chat_tab_item" id="chatTabLine">完成度趋势</div>
            </div>
        </div>

        <div class="chat_content_area" id="chatContentArea">
            <div id="chart_heatmap_container" style="width: 100%;"></div>
            <div id="chart_line_container" style="width: 100%; display: none;"></div>
        </div>

    </div>
`;