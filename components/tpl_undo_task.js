window.AppTemplates.undoTask = `
	<div class="main-top-bar">
		<div class="undo_title_group">
			<h2 style="font-size: 18px; color: var(--text-main); margin: 0;">
			<span class="rewardcfg_title">↩️撤销作业</span>
				
			</h2>
			<input type="date" class="undo_date_picker" id="undoTaskDateSel" value="2026-03-15">
		</div>
		<div></div>
	</div>

	<div class="undo_wrapper">

		<!-- 左侧：当日已收 (应用融合下拉) -->
        <div class="undo_sidebar fusion_sidebar">
            
            <!-- 融合式下拉头 -->
            <div class="fusion_header_trigger" id="undoTaskClassTrigger" >
                <div class="fusion_title_group">
                    <span id="undoTaskTitleName">三年级（1）班</span>
                    <i class="fusion_arrow">▼</i>
                </div>
            </div>

            <!-- 班级选择菜单 -->
            <div class="fusion_menu"  id="undoTaskClsMenu">
			
            </div>

            <div class="common_subject_list" id="undoTaskSubjectList">
				
            </div>
        </div>

		<!-- 右侧：人员名单 -->
		<div class="undo_main">
			<!-- 👇 这里的父元素加上 common_split_header -->
			<div class="undo_main_header common_split_header">
				
				<!-- 1. 左侧：任务名 -->
				<div class="undo_current_task" id="undoTaskTitleSub">语文 BBB</div>

				<!-- 2. 中间：统计文本 (加上 common_split_center，实现绝对居中) -->
				<div class="common_stat_text common_split_center" id="undoTaskClsItem">
					全班 <span id="undoTaskStuItems">46</span> /
					已交 <span class="common_text_green" id="undoTaskStuDone">4</span> /
					撤销 <span class="common_text_red" id="undoTaskStuSle">0</span>
				</div>

				<!-- 3. 右侧：操作区 -->
				<div class="undo_action_group">
					<label class="undo_checkbox_label" id="undoTaskAllCheck">
						<input type="checkbox"> 全选
					</label>
					<button class="common_btn_submit" id="undoTaskSubmit">确认撤销</button>
				</div>
			</div>

			<div class="common_stu_grid" id="undoTaskStuGrid">
			
			</div>
		</div>

	</div>
`;