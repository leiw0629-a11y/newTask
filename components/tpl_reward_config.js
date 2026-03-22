window.AppTemplates.rewardConfig = `
	<div class="main-top-bar">
		<h2 class="rewardcfg_title">
			<span>🎁</span>
			奖励设置
		</h2>
	</div>

<div class="rewardcfg_wrapper">

    <!-- 左侧班级 -->
    <div class="rewardcfg_class_panel">

        <div class="rewardcfg_panel_header">
            <div class="rewardcfg_panel_title">
                <span>班级列表</span>
            </div>
        </div>

        <div class="common_class_list" id="rewardCLsList">

            <div class="common_class_item active">
                三年级（1）班
            </div>

            <div class="common_class_item">
                三年级（2）班
            </div>

            <div class="common_class_item">
                四年级（1）班
            </div>

        </div>

    </div>


    <!-- 右侧奖励配置 -->
    <div class="rewardcfg_setting_panel id="rewardcfgSettingPanel">

        <!-- 连续奖励 -->
        <div class="rewardcfg_card">

            <div class="rewardcfg_card_header">
                <span class="rewardcfg_card_title">🎯 连续奖励</span>
                <span class="rewardcfg_desc">连续完成任务获得奖励，中断重置</span>
            </div>

            <div class="rewardcfg_rows">

                <div class="rewardcfg_row">
                    <label class="macaron-toggle">
						<input type="checkbox" >
						<span class="slider"></span>
					</label>
                    <div class="rewardcfg_level">第1关</div>
                    <input class="rewardcfg_input_small" type="number" placeholder="目标数 (3)">
                    <input class="rewardcfg_input" placeholder="展示名称">
                    <input class="rewardcfg_input" placeholder="真实奖励内容">
                </div>

                <div class="rewardcfg_row">
                    <label class="macaron-toggle">
						<input type="checkbox" >
						<span class="slider"></span>
					</label>
                    <div class="rewardcfg_level">第2关</div>
                    <input class="rewardcfg_input_small" type="number" placeholder="目标数 (7)">
                    <input class="rewardcfg_input" placeholder="展示名称">
                    <input class="rewardcfg_input" placeholder="真实奖励内容">
                </div>

                <div class="rewardcfg_row">
                    <label class="macaron-toggle">
						<input type="checkbox" >
						<span class="slider"></span>
					</label>
                    <div class="rewardcfg_level">第3关</div>
                    <input class="rewardcfg_input_small" type="number" placeholder="目标数 (21)">
                    <input class="rewardcfg_input" placeholder="展示名称">
                    <input class="rewardcfg_input" placeholder="真实奖励内容">
                </div>

            </div>
			<div class="rewardcfg_card_footer">
				<button class="common_btn_submit" id="rewardcontBtn">保存连续奖励</button>
			</div>

        </div>


        <!-- 累计奖励 -->
        <div class="rewardcfg_card">

            <div class="rewardcfg_card_header">
                <span class="rewardcfg_card_title">📈 累计奖励</span>
                <span class="rewardcfg_desc">累计完成任务获得奖励，不会重置</span>
            </div>

            <div class="rewardcfg_rows">

                <div class="rewardcfg_row">
                    <label class="macaron-toggle">
						<input type="checkbox" >
						<span class="slider"></span>
					</label>
					<div class="rewardcfg_level">第1关</div>
                    <input class="rewardcfg_input_small" type="number" placeholder="累计数 (10)">
                    <input class="rewardcfg_input" placeholder="展示名称">
                    <input class="rewardcfg_input" placeholder="真实奖励内容">
                </div>

                <div class="rewardcfg_row">
                    <label class="macaron-toggle">
						<input type="checkbox" >
						<span class="slider"></span>
					</label>
                    <div class="rewardcfg_level">第2关</div>
                    <input class="rewardcfg_input_small" type="number" placeholder="累计数 (30)">
                    <input class="rewardcfg_input" placeholder="展示名称">
                    <input class="rewardcfg_input" placeholder="真实奖励内容">
                </div>

                <div class="rewardcfg_row">
                    <label class="macaron-toggle">
						<input type="checkbox" >
						<span class="slider"></span>
					</label>
                    <div class="rewardcfg_level">第3关</div>
                    <input class="rewardcfg_input_small" type="number" placeholder="累计数 (100)">
                    <input class="rewardcfg_input" placeholder="展示名称">
                    <input class="rewardcfg_input" placeholder="真实奖励内容">
                </div>

            </div>
			<div class="rewardcfg_card_footer">
				<button class="common_btn_submit" id="rewardCumBtn">保存累计奖励</button>
			</div>
        </div>
		
		<div class="rewardcfg_bottom_notice">
			<div class="rewardcfg_bottom_notice_list">
				<div class="rewardcfg_bottom_notice_item">
					<span class="rewardcfg_bottom_notice_dot"></span>
					<span>连续奖励适合用来鼓励学生保持连续完成习惯，中断后会重新计算。</span>
				</div>

				<div class="rewardcfg_bottom_notice_item">
					<span class="rewardcfg_bottom_notice_dot"></span>
					<span>累计奖励适合长期激励，达到目标后即可获得，不会因为中断而清零。</span>
				</div>

				<div class="rewardcfg_bottom_notice_item">
					<span class="rewardcfg_bottom_notice_dot"></span>
					<span>展示名称建议写得有趣一点，方便学生理解；真实奖励内容建议写清楚，方便老师后续兑现。</span>
				</div>
			</div>
		</div>

    </div>
	
	

</div>

`;