window.AppTemplates.settings = `
    <div class="main-top-bar">
        <h2 class="isSet_page_title">
            <span>⚙️</span>基础设置
        </h2>
        <div></div> 
    </div>

    <div class="isSet_wrapper">
        <div class="isSet_grid">
            
            <div class="isSet_card">
                <div class="isSet_card_title">
                    <div class="isSet_title_text">安全与规则</div>
                    <button class="isSet_btn_confirm" id="btnSaveBaseSet">保存设置</button>
                </div>
                
                <div class="isSet_form_row">
                    <span class="isSet_label">教师密码</span>
                    <input type="text" class="isSet_input" id="teacherPass" maxlength="15">
                </div>
                <div class="isSet_form_row">
                    <span class="isSet_label">学生密码</span>
                    <input type="text" class="isSet_input" id="studentPass" maxlength="15">
                </div>
                <div class="isSet_form_row">
                    <span class="isSet_label">补交期限(天)</span>
                    <input type="number" class="isSet_input" id = "maxMakeupDays" >
                </div>
                <div class="isSet_form_row">
                    <span class="isSet_label">撤销期限(天)</span>
                    <input type="number" class="isSet_input" id="maxUndoDays">
                </div>
            </div>

            <div class="isSet_card">
                <div class="isSet_card_title">
                    <div class="isSet_title_text">科目配置</div>
                    <button class="isSet_tag_add" id="btnShowAddSubject">添加科目</button>
                </div>
                
                <div class="isSet_tag_list isSet_scrollable_list" id="subjectTagList">
					<div class="isSet_tag tag-orange">
						<span class="isSet_tag_edit" 
							  contenteditable="true" 
							  onfocus="this.parentElement.classList.add('is-editing')"
							  onblur="this.parentElement.classList.remove('is-editing')"
							  onkeydown="if(event.key === 'Enter') { event.preventDefault(); this.blur(); }">语文</span> 
						<span class="isSet_tag_close">✖</span>
					</div>
					
					<div class="isSet_tag tag-orange">
						<span class="isSet_tag_edit" 
							  contenteditable="true" 
							  onfocus="this.parentElement.classList.add('is-editing')"
							  onblur="this.parentElement.classList.remove('is-editing')"
							  onkeydown="if(event.key === 'Enter') { event.preventDefault(); this.blur(); }">数学</span> 
						<span class="isSet_tag_close">✖</span>
					</div>
					
					<div class="isSet_tag tag-orange">
						<span class="isSet_tag_edit" 
							  contenteditable="true" 
							  onfocus="this.parentElement.classList.add('is-editing')"
							  onblur="this.parentElement.classList.remove('is-editing')"
							  onkeydown="if(event.key === 'Enter') { event.preventDefault(); this.blur(); }">英语</span> 
						<span class="isSet_tag_close">✖</span>
					</div>
				</div>

                <div class="isSet_add_grade_area" id="addSubjectArea" style="flex-direction: column; align-items: stretch; border-top: 1px dashed #FFEEE4;">
                    <textarea class="isSet_input" id="newSubjectsTextarea" rows="3" placeholder="请输入科目名称，一行一个&#10;" style="width: 100%; height: auto; text-align: left; resize: none; line-height: 1.5; padding: 10px; border-radius: 12px;"></textarea>
                    
                    <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
                        <button class="isSet_btn_confirm" id="btnCancelSubject" style="background: transparent; color: var(--text-sub);" >取消</button>
                        <button class="isSet_btn_confirm" id="btnSaveSubjects">保存</button>
                    </div>
                </div>
            </div>
			
			
            <div class="isSet_card">
                <div class="isSet_card_title">
                    <div class="isSet_title_text">作业标签设置<span class="isSet_title_hint">无需记录订正，此项留空即可。</span></div>
                    <button class="isSet_tag_add" id="btnShowAddGrade" >添加标签</button>
                </div>
                
                <div class="isSet_tag_list" id="gradeTagList">
                </div>

                <div class="isSet_add_grade_area" id="addGradeArea" style="flex-direction: column; align-items: stretch;">
    
				<div style="display: flex; align-items: center; justify-content: space-between;">
					
					<div style="display: flex; align-items: center; gap: 20px;"> <input type="text" class="isSet_input" id="newGradeInput" maxlength="4" placeholder="标签名称" style="width: 120px;">
						
						<div style="display: flex; align-items: center; gap: 8px;">
							<span style="font-size: 13px; font-weight: bold; color: var(--text-main);">标签颜色</span>
							<div class="isSet_color_picker" id="gradeColorPicker">
								<div class="isSet_color_dot c-green active" data-color="tag-green"></div> 
								<div class="isSet_color_dot c-blue" data-color="tag-blue"></div>
								<div class="isSet_color_dot c-orange" data-color="tag-orange"></div>
								<div class="isSet_color_dot c-red" data-color="tag-red"></div>
								<div class="isSet_color_dot c-purple" data-color="tag-purple"></div>
								<div class="isSet_color_dot c-yellow" data-color="tag-yellow"></div>
								<div class="isSet_color_dot c-cyan" data-color="tag-cyan"></div>
								<div class="isSet_color_dot c-gray" data-color="tag-gray"></div>
							</div>
						</div>

					</div>
					
					<div style="display: flex; flex-direction: column; gap: 10px; justify-content: center;">
						<label class="isSet_checkbox_label" style="margin: 0;">
							<input type="checkbox" id="isRewriteCheckbox" class="isSet_checkbox">
							此标签需要重写作业
						</label>
						<label class="isSet_checkbox_label" style="margin: 0;">
							<input type="checkbox" id="isShowOverviewCheckbox" class="isSet_checkbox">
							此标签在总览中展示
						</label>
					</div>
				</div>
				
				<div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 15px;">
					<button class="isSet_btn_confirm" id="btnCancelGrade" style="background: transparent; color: var(--text-sub);" >取消</button>
					<button class="isSet_btn_confirm" id="btnSaveGradeOnly">保存并收起</button>
					<button class="isSet_btn_confirm" id="btnSaveAndNextGrade">保存并继续</button>
				</div>
    
			</div>
				
            </div>

				<div class="isSet_card">
					<div class="isSet_card_title">
						<div class="isSet_title_text">快捷评语<span class="isSet_title_hint">无需记录订正，此项留空即可。</span></div>
						<button class="isSet_tag_add" id="btnShowAddPhrase" >添加评语</button>
					</div>
					
					<div id="phraseListContainer" class="isSet_scrollable_list" style="display: flex; flex-direction: column; gap: 6px;">
						<div class="isSet_shortcut_row">
							<span class="isSet_short_code">书写工整 <span class="isSet_tag_close">✖</span></span>
							<div class="isSet_input_wrapper">
								<input type="text" class="isSet_input isSet_input_long" value="今天的字写得非常工整，继续保持哦！" maxlength="30">
								<div class="isSet_inline_save" title="保存修改">✔</div>
							</div>
						</div>

						<div class="isSet_shortcut_row">
							<span class="isSet_short_code">思路清晰 <span class="isSet_tag_close">✖</span></span>
							<div class="isSet_input_wrapper">
								<input type="text" class="isSet_input isSet_input_long" value="解题思路非常清晰，逻辑严密，太棒了！" maxlength="30">
								<div class="isSet_inline_save" title="保存修改">✔</div>
							</div>
						</div>
					</div>

					<div class="isSet_add_grade_area" id="addPhraseArea" style="flex-direction: column; align-items: stretch; border-top: 1px dashed #FFEEE4;">
						<div style="display: flex; gap: 10px;">
							<input type="text" class="isSet_input" id="newPhraseCode" maxlength="5" placeholder="快捷词" style="width: 120px;">
							<input type="text" class="isSet_input isSet_input_long" id="newPhraseText" maxlength="30" placeholder="请输入完整的评语内容...30个字以内">
						</div>
						<div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
							<button class="isSet_btn_confirm" id="btnCancelPhrase" style="background: transparent; color: var(--text-sub);" >取消</button>
							<button class="isSet_btn_confirm" id="btnSavePhraseOnly">保存并收起</button>
							<button class="isSet_btn_confirm" id="btnSaveAndNextPhrase">保存并继续</button>
						</div>
					</div>
				</div>
				
				
        </div>
    </div>
`;