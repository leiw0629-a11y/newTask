window.AppTemplates.submitTask = `
    <div class="main-top-bar">
        <h2 class="rewardcfg_title">
			<span>📥</span>
			提交作业
		</h2>
    </div>

    <div class="isBth_wrapper">
        
        <div class="isBth_sidebar">
            
            <div class="isBth_sidebar_header isBth_title_bar">
                <div class="isBth_date_wrapper" onclick="document.getElementById('isBthDateInput').showPicker()">
                    <input type="date" id="isBthDateInput" class="isBth_date_picker">
                    <span class="isBth_date_label">作业</span>
                </div>
            </div>
            
            <div class="common_subject_list" id="isBthSujectList">
            </div>
            
        </div>

        <div class="isBth_main">
            
            <div class="isBth_main_header common_split_header">
                
                <div class="isBth_current_task" id="isBthTitleName">语文 BBB</div>
                
                <div class="common_split_center common_stat_text" id="taskSubmitTtile">
                    全班 <span id="classStuNum">46</span> / 
                    应交 <span class="common_text_green" id="isBthDueCount">46</span> / 
                    实交 <span class="common_text_red" id="isBthActualCount">8</span>
                </div>
                
                <div class="isBth_action_group">
                    <label class="isBth_checkbox_label" id="isBthAllSelect">
                        <input type="checkbox"> 全选
                    </label>
                    <button class="common_btn_submit" id="isBthBtn">完成录入</button>
                </div>
            </div>

            <div class="common_stu_grid" id="isBthTaskStuCard">

            </div>

        </div>
    </div>
    <script>
        (function() {
            const dateInput = document.getElementById('isBthDateInput');
            if (dateInput) {
                const now = new Date();
                // 格式化为 YYYY-MM-DD
                const y = now.getFullYear();
                const m = String(now.getMonth() + 1).padStart(2, '0');
                const d = String(now.getDate()).padStart(2, '0');
                dateInput.value = \`\${y}-\${m}-\${d}\`;
            }
        })();
    </script>
`;