window.AppTemplates.stuInfo = `
<div class="main-top-bar">
    <div class="stuinfo_top">
        <button class="stuinfo_back" id="stuInfoBackBtn">← 返回</button>
        <div class="stuinfo_title">
            <span id="stuInfoClassName">三年级（2）班</span> · <span id="stuInfoStudentName">张小雨</span> · 
            <span id="stuInfoTimeRange">近一周</span>·作业记录
        </div>
    </div>
</div>

<div class="stuinfo_wrapper">

    <!-- 统计区 -->
    <div class="stuinfo_stats">
        
        <div style="display: flex; align-items: center; gap: 8px; margin-right: 16px;">
            <span style="font-size: 14px; font-weight: 900; color: #8D6E63;">作业：</span>
            
            <div class="stuinfo_stat_item stat_total">
                <span class="stuinfo_stat_label">总数</span>
                <span class="stuinfo_stat_value" id="stuInfoTotal">10次</span>
            </div>
            <div class="stuinfo_stat_item stat_alert">
                <span class="stuinfo_stat_label" >缺交</span>
                <span class="stuinfo_stat_value" id="stuInfoMissing">3次</span>
            </div>
            
            <div class="stuinfo_stat_item stat_warning">
                <span class="stuinfo_stat_label" >补交</span>
                <span class="stuinfo_stat_value" id="stuInfoLate">3次</span>
            </div>
        </div>

        <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 14px; font-weight: 900; color: #8D6E63;">评价：</span>
            <div class="stuinfo_stat_item stat_good">
                <span class="stuinfo_stat_label">优秀</span>
                <span class="stuinfo_stat_value">3次</span>
            </div>
            <div class="stuinfo_stat_item stat_good">
                <span class="stuinfo_stat_label">良好</span>
                <span class="stuinfo_stat_value">2次</span>
            </div>
            <div class="stuinfo_stat_item stat_normal">
                <span class="stuinfo_stat_label">一般</span>
                <span class="stuinfo_stat_value">2次</span>
            </div>
            <div class="stuinfo_stat_item stat_alert">
                <span class="stuinfo_stat_label">重做</span>
                <span class="stuinfo_stat_value">5次</span>
            </div>
            <div class="stuinfo_stat_item stat_alert">
                <span class="stuinfo_stat_label">重做</span>
                <span class="stuinfo_stat_value">5次</span>
            </div>
        </div>

        <div class="dropdown-wrapper">
            <button class="time-dropdown-btn" id="stuInfoTimeBtn">
                <span>📅</span> 近一周
            </button>
            
            <div class="time-dropdown-menu" id="stuInfoTimeMenu">
                <div class="time-menu-item" data-value="week">📅 近一周</div>
                <div class="time-menu-item" data-value="month">🌙 近一月</div>
                <div class="time-menu-item" data-value="custom">⚙️ 自定义...</div>
            </div>
            <div class="custom-date-popover" id="stuInfoCustomDate">
                <input type="date" class="custom-date-input" id="stuInfoStartDate" />
                <span style="color:#FFAB91;">-</span>
                <input type="date" class="custom-date-input" id="stuInfoEndDate" />
                <button class="custom-date-confirm" id="stuInfoCustomDateConfirm">确定</button>
            </div>
        </div>
    </div>


    <!-- 三列表区域 -->
    <div class="stuinfo_lists">

        <!-- 今日缺交 -->
        <div class="stuinfo_panel stuinfo_today">

            <div class="stuinfo_panel_title">
                今日缺交
            </div>

            <div class="stuinfo_table_header grid_today">
                <div>科目</div>
                <div>内容</div>
                <div>操作</div>
            </div>

            <div class="stuinfo_table_body" id="stuInfoTableBodyToday">

                <div class="stuinfo_row grid_today">
                    <div>语文</div>
                    <div>第8课生字</div>
                    <div>
                        <button class="stuinfo_btn_action">补交</button>
                    </div>
                </div>

            </div>

        </div>


        <!-- 历史缺交 -->
        <div class="stuinfo_panel stuinfo_history">

            <div class="stuinfo_panel_title">
                历史缺交
            </div>

            <div class="stuinfo_table_header grid_history">
                <div>日期</div>
                <div>科目</div>
                <div>内容</div>
                <div>操作</div>
            </div>

            <div class="stuinfo_table_body" id="stuInfoTableBodyHistory">

                <div class="stuinfo_row grid_history">
                    <div>3-12</div>
                    <div>数学</div>
                    <div>口算练习3</div>
                    <div>
                        <button class="stuinfo_btn_action">补交</button>
                    </div>
                </div>

            </div>

        </div>


        <!-- 作业记录 -->
        <div class="stuinfo_panel stuinfo_fix">

            <div class="stuinfo_panel_title">
                作业记录
            </div>

            <div class="stuinfo_table_header grid_fix">
                <div>日期</div>
                <div>科目</div>
                <div>内容</div>
                <div>补交</div>
                <div>类型</div>
                <div>评语</div>
                <div>操作</div>
            </div>

            <div class="stuinfo_table_body" id="stuInfoTableBodyFix">

                <div class="stuinfo_row grid_fix">
                    <div>3-11</div>
                    <div>英语</div>
                    <div>单词默写</div>
                    <div>正常</div>
                    <div Style="user-select: none;">重做AAAA</div>
                    <div>拼写错误较多</div>
                    <div>
                        <button class="stuinfo_btn_action">
                            提交
                        </button>
                    </div>
                </div>

            </div>

        </div>

    </div>

</div>
`;