window.AppTemplates.rewardLog = `
    <div class="main-top-bar">
        <div class="rewardlog_title_group">
            <h2 class="rewardlog_title">
                <span>🏆</span>奖励记录
            </h2>
        </div>
        <div></div>
    </div>

    <div class="rewardlog_wrapper">

        <!-- 左侧：班级选择 -->
        <div class="rewardlog_sidebar">
            <div class="rewardlog_sidebar_header">班级选择</div>

            <div class="rewardlog_class_list" id="rewardlogCLassList">
                <div class="common_class_item active">三年级（1）班</div>
                <div class="common_class_item">三年级（2）班</div>
                <div class="common_class_item">三年级（3）班</div>
                <div class="common_class_item">三年级（4）班</div>
                <div class="common_class_item">四年级（1）班</div>
                <div class="common_class_item">四年级（2）班</div>
            </div>
        </div>

        <!-- 右侧：奖励记录 -->
        <div class="rewardlog_main" id="rewardlogMain">

            <div class="rewardlog_content">

                <!-- 左：连续奖励 -->
                <div class="rewardlog_panel">
                    <div class="rewardlog_panel_header">
                        <span class="rewardlog_panel_title">🎯 连续奖励</span>
                        <span class="rewardlog_panel_count">12条记录</span>
                    </div>

                    <div class="rewardlog_table rewardlog_table_head">
                        <div>学生姓名</div>
                        <div>连续次数</div>
                        <div>获得奖励</div>
                    </div>

                    <div class="rewardlog_table_body">
                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">张小雨</div>
                            <div class="rewardlog_times">7次</div>
                            <div><span class="rewardlog_tag">免写卡</span></div>
                        </div>

                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">李思琪</div>
                            <div class="rewardlog_times">5次</div>
                            <div><span class="rewardlog_tag">小红花</span></div>
                        </div>

                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">王嘉怡</div>
                            <div class="rewardlog_times">10次</div>
                            <div><span class="rewardlog_tag">奖励贴纸</span></div>
                        </div>

                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">陈宇轩</div>
                            <div class="rewardlog_times">6次</div>
                            <div><span class="rewardlog_tag">积分翻倍卡</span></div>
                        </div>

                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">杜烨进</div>
                            <div class="rewardlog_times">8次</div>
                            <div><span class="rewardlog_tag">小奖章</span></div>
                        </div>
                    </div>
                </div>

                <!-- 右：累计奖励 -->
                <div class="rewardlog_panel">
                    <div class="rewardlog_panel_header">
                        <span class="rewardlog_panel_title">📈 累计奖励</span>
                        <span class="rewardlog_panel_count">8条记录</span>
                    </div>

                    <div class="rewardlog_table rewardlog_table_head">
                        <div>学生姓名</div>
                        <div>累计次数</div>
                        <div>获得奖励</div>
                    </div>

                    <div class="rewardlog_table_body">
                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">艾思怡</div>
                            <div class="rewardlog_times">15次</div>
                            <div><span class="rewardlog_tag">文具礼包</span></div>
                        </div>

                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">蔡诗琳</div>
                            <div class="rewardlog_times">20次</div>
                            <div><span class="rewardlog_tag">免写卡</span></div>
                        </div>

                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">蔡梓琳</div>
                            <div class="rewardlog_times">12次</div>
                            <div><span class="rewardlog_tag">小红花</span></div>
                        </div>

                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">郭俊浠</div>
                            <div class="rewardlog_times">18次</div>
                            <div><span class="rewardlog_tag">奖励贴纸</span></div>
                        </div>

                        <div class="rewardlog_table rewardlog_row">
                            <div class="rewardlog_name">郭烨豪</div>
                            <div class="rewardlog_times">25次</div>
                            <div><span class="rewardlog_tag">小奖章</span></div>
                        </div>
                    </div>
                </div>

            </div>
        </div>

    </div>
`;