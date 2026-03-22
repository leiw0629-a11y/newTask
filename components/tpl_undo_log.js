window.AppTemplates.undoLog = `
    <div class="main-top-bar">
        <div class="undoLog_title_group">
            <h2 class="undoLog_page_title">
                <span>🧾<span id="undoLogClsTile">三年级 1 班</span></span>撤销日志
            </h2>
            <input type="date" class="undoLog_date_picker" id="undoLogDate" value="2026-03-15">
        </div>
        <div></div>
    </div>

    <div class="undoLog_wrapper">
        <div class="undoLog_sidebar">
            <div class="undoLog_sidebar_header">班级列表</div>
            <div class="common_class_list" id="undoLogCLassList">
            </div>
        </div>

        <div class="undoLog_main">
            <div class="undoLog_main_header">
                <div class="undoLog_col_name">学生姓名</div>
                <div class="undoLog_col_submit">提交时间</div>
                <div class="undoLog_col_subject">科目</div>
                <div class="undoLog_col_content">内容</div>
                <div class="undoLog_col_revoke">撤销时间</div>
                <div class="undoLog_col_operator">操作人</div>
            </div>

            <div class="undoLog_table_wrap">
                <div class="undoLog_list_body" id="undoLogList">
                    </div>
            </div>
        </div>
    </div>
`;