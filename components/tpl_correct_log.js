window.AppTemplates.correctLog = `
    <div class="main-top-bar">
        <div class="correctLog_title_group">
            <h2 class="correctLog_page_title">
                <span>📋</span>订正记录
            </h2>
            <input type="date" class="correctLog_date_picker" id="correctLogDateSel">
        </div>
        <div></div>
    </div>

    <div class="correctLog_wrapper">

        <div class="correctLog_sidebar fusion_sidebar">
            <div class="fusion_header_trigger" id="correctLogClassTrigger">
                <div class="fusion_title_group">
                    <span id="correctLogClsName">暂无班级</span>
                    <i class="fusion_arrow">▼</i>
                </div>
            </div>

            <div class="fusion_menu" id="correctLogClsMenu">
            </div>

            <div class="common_subject_list" id="correctLogSubjectList">
            </div>
        </div>

        <div class="correctLog_main">
            <div class="correctLog_main_header" style="user-select: none;">
                <div class="correctLog_col_name">姓名</div>
                <div class="correctLog_col_content">作业内容</div>
                <div class="correctLog_col_level">评级</div>
                <div class="correctLog_col_note">批示内容</div>
                <div class="correctLog_col_img">图片</div>
                <div class="correctLog_col_time">订正时间</div>
            </div>

            <div class="correctLog_table_wrap">
                <div class="correctLog_list_body" id="correctLogTableBody">
                    </div>
            </div>
        </div>

    </div>
`;