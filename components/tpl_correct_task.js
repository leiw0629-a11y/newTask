window.AppTemplates.correctTask = `
    <div class="main-top-bar">
        <div class="correct_title_group">
            <h2 class="correct_page_title">
                <span>✏️</span>订正作业
            </h2>
            <input type="date" class="correct_date_picker" id="correctTaskDateSel" value="2026-03-15">
        </div>
        <div></div>
    </div>

    <div class="correct_wrapper">

        <div class="correct_sidebar fusion_sidebar">
            
            <div class="fusion_header_trigger" id="correctTaskClassTrigger">
                <div class="fusion_title_group">
                    <span id="correctTaskClsName"></span>
                    <i class="fusion_arrow">▼</i>
                </div>
            </div>

            <div class="fusion_menu" id="correctTaskClsMenu">
            </div>

            <div class="common_subject_list" id="correctTaskSubjectList">
            </div>
        </div>

        <div class="correct_student_panel">
            <div class="correct_student_header" >学生列表</div>

            <div class="correct_student_list" id="correctTaskStuList">
                
            </div>
        </div>

        <div class="correct_main" id="correctTaskMainPanel">
            <div class="correct_main_header">
                <div class="correct_main_title" id="correctTaskMainTitle">
                    
                </div>
                <div class="correct_main_meta" id="correctTaskProgress">
                   
                </div>
            </div>

            <div class="correct_form_area" id="correctFormArea">

                <div class="correct_block">
                    <div class="correct_block_title">评级</div>
                    <div class="correct_level_group" id="correctTaskLevelGroup">
                        
                    </div>
                </div>

                <div class="correct_block">
                    <div class="correct_block_title">快捷批语</div>
                    <div class="correct_quick_group" id="correctTaskQuickGroup">
                       
                    </div>
                </div>

                <div class="correct_block">
                    <div class="correct_block_title">批示备注</div>
                    <textarea class="correct_textarea" id="correctTaskTextarea" placeholder="请输入老师批示，例如：订正基本完成，但应用题步骤还需要更清楚。"></textarea>
                </div>

                <div class="correct_block">
                    <div class="correct_block_title">图片附件</div>
                    <div class="correct_upload_area">
                        <button class="correct_upload_btn" id="correctTaskUploadBtn">+ 上传图片</button>
                        <div class="correct_upload_tip">以后接服务器后，这里可以显示学生图片 / 老师批改图</div>
                    </div>
                </div>

                <div class="correct_action_bar">
                    <button class="correct_btn_ghost" id="correctTaskSaveStayBtn">保存并停留</button>
                    <button class="common_btn_submit" id="correctTaskSaveNextBtn">保存并下一个</button>
                </div>

            </div>
        </div>

    </div>
`;