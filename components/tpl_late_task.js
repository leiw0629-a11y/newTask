window.AppTemplates.lateTask = `
    <div class="main-top-bar">
        
        <h2 class="rewardcfg_title">
			<span>⏰</span>
			补交作业
		</h2>
    </div>

    <div class="isLate_wrapper">
        
        <div class="isLate_sidebar">
            <div class="isLate_sidebar_header">待补交 (<span id="lateTaskCount">0</span>人)</div>
            
            <div class="isLate_stu_list" id="lateStuList">
                <div class="isLate_stu_item isLate_active">301 艾思怡</div>
                <div class="isLate_stu_item">302 蔡诗琳</div>
                <div class="isLate_stu_item">303 蔡梓琳</div>
            </div>
        </div>

        <div class="isLate_main">
            
            <div class="isLate_main_header">
                <!-- 1. 左侧：学生姓名 -->
                <div class="isLate_header_left">
                    <span class="isLate_target_name" id="isLateStuName">301 艾思怡</span>
                </div>
                
                <!-- 2. 中间：统计标签 (已拆分出单独的 span 供 JS 填充) -->
                <div class="isLate_target_stats">
                    待补交(<span id="isLate_pending_num">0</span>) ｜ 已选: <span id="isLate_selected_num">0</span>
                </div>
                
                <!-- 3. 右侧：操作区 -->
                <div class="isLate_header_right">
                    <label class="isLate_checkbox_label" id="isLateAllSelect">
                        <input type="checkbox"> 全选
                    </label>
                    <button class="common_btn_submit" id="isLateSubmitBtn">完成补交</button>
                </div>
            </div>

            <div class="isLate_task_list" id="isLateTaskList">
                
                <label class="isLate_task_row active">
                    <div class="isLate_row_left">
                        <input type="checkbox" style="width:16px; height:16px; accent-color: #FF7043; cursor:pointer;">
                        <span class="isLate_task_title">数学</span>
                    </div>
                    
                    <div class="isLate_row_middle">
                        <div class="isLate_info_text">日期：<span>2026-03-14</span></div>
                        <div class="isLate_info_text">内容：<span>应用题练习册 P12</span></div>
                    </div>
                    
                    <div class="isLate_row_right">
                        <button class="isLate_btn_single">立即补交</button>
                    </div>
                </label>

                <label class="isLate_task_row">
                    <div class="isLate_row_left">
                        <input type="checkbox" style="width:16px; height:16px; accent-color: #FF7043; cursor:pointer;">
                        <span class="isLate_task_title">数学</span>
                    </div>
                    
                    <div class="isLate_row_middle">
                        <div class="isLate_info_text">日期：<span>2026-03-14</span></div>
                        <div class="isLate_info_text">内容：<span>口算题卡 第10页</span></div>
                    </div>
                    
                    <div class="isLate_row_right">
                        <button class="isLate_btn_single">立即补交</button>
                    </div>
                </label>

                <label class="isLate_task_row">
                    <div class="isLate_row_left">
                        <input type="checkbox" style="width:16px; height:16px; accent-color: #FF7043; cursor:pointer;">
                        <span class="isLate_task_title">语文</span>
                    </div>
                    
                    <div class="isLate_row_middle">
                        <div class="isLate_info_text">日期：<span>2026-03-06</span></div>
                        <div class="isLate_info_text">内容：<span>第一单元测试卷 订正</span></div>
                    </div>
                    
                    <div class="isLate_row_right">
                        <button class="isLate_btn_single">立即补交</button>
                    </div>
                </label>

            </div>

        </div>
    </div>
`;