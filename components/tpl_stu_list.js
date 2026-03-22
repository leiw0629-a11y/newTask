window.AppTemplates.stuList = `
    <div class="main-top-bar">
        
        <h2 style="font-size: 18px; font-weight: 900; color: var(--text-main); margin: 0;"><span>📊</span>作业录入总览</h2>
    </div>

    <div class="table-toolbar">
        <div class="dropdown-wrapper">
            <button class="time-dropdown-btn" id="stuListTimeBtn">
                <span>📅</span> 近一周
            </button>
            
            <div class="time-dropdown-menu" id="stuListTimeMenu">
                <div class="time-menu-item" data-value="week">📅 近一周</div>
                <div class="time-menu-item" data-value="month">🌙 近一月</div>
                <div class="time-menu-item" data-value="custom">⚙️ 自定义...</div>
            </div>

            <div class="custom-date-popover" id="stuListCustomDate">
                <input type="date" class="custom-date-input" id="stuListStartDate" />
                <span style="color:#FFAB91;">-</span>
                <input type="date" class="custom-date-input" id="stuListEndDate" />
                <button class="custom-date-confirm" id="stuListCustomDateConfirm">确定</button>
            </div>
        </div>

        <div class="toolbar-item" style="margin-left: 10px;">
            <div class="stu-search-wrapper">
                <input type="text" class="stu-search-input" id="stuListSearchInput" placeholder="🔍 搜索学生...">
                <span class="stu-search-clear" id="stuListSearchClear" title="清空搜索">✖</span>
            </div>
        </div>

        <div class="toolbar-center-capsule">
            <span id="stuListClassName"></span> | <span id="stuListDateRange"></span>
        </div>
    </div>

    <div class="table-container" id="stuListTableContainer">
        <table class="homework-table" id="stuListTable">
            <thead>
                <tr style="user-select: none;" id="stuListTableHead">
                    <th style="border-radius: 8px 0 0 8px; min-width: 80px;">学生</th>
                    
                    <th>作业总数</th>
                    <th>已交次数</th>
                    <th>补交次数</th>
                    <th>缺交</th>
                    
                    <th>完成度</th> 
                    
                    <th>优秀</th>
                    <th>良好</th>
                    <th>一般</th>
                    <th>需重写</th>
                    <th>已重写</th>
                    
                    <th style="border-radius: 0 8px 8px 0;">详情</th>
                </tr>
            </thead>
            <tbody id="stuListTableBody">
                <tr class="table-row-hover">
                    <td>
                        <div style="font-weight: 800; font-size: 14px;">张启亮</div>
                    </td>
                    
                    <td><div style="font-weight: bold; color: #6D4C41;">24</div></td>
                    <td><div style="font-weight: bold; color: #81C784;">18</div></td>
                    <td><div style="font-weight: bold; color: #6D4C41;">2次</div></td> <td><span class="data-pill alert">4次</span></td>

                    <td>
                        <div class="mini-progress-wrapper">
                            <div class="mini-progress-track">
                                <div class="mini-progress-fill fill-warning" style="width: 80%;"></div>
                            </div>
                            <span class="mini-progress-text">80%</span>
                        </div>
                    </td>

                    <td class="num-excellent">12</td>
                    <td class="num-good">5</td>
                    <td class="num-normal">2</td>

                    <td><span class="data-pill warning">2次</span></td>
                    
                    <td class="num-success">3次</td>

                    <td>
                        <button class="btn-macaron-action" onclick="logicStuInfo.init()">详情</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
`;
