window.logicRewardConfig = {

    // 记录当前正在编辑的班级名称
    currentClass: null,

    get els() {
        return {
            rewardCLsList : document.getElementById('rewardCLsList'),
            rewardcontBtn : document.getElementById('rewardcontBtn'), // 连续奖励保存
            rewardCumBtn  : document.getElementById('rewardCumBtn'),  // 累计奖励保存 (注意 HTML 模板里要把 ID 改对)
            rightPanel    : document.querySelector('.rewardcfg_setting_panel'), // 右侧总面板
            streakCard    : document.querySelectorAll('.rewardcfg_card')[0], // 连续奖励卡片
            totalCard     : document.querySelectorAll('.rewardcfg_card')[1]  // 累计奖励卡片
        };
    },

    init() {
        console.log("🏝️ 奖励设置：开始初始化...");
        this.renderDefaultWorkspace();
        
        // 1. 渲染班级列表并处理空状态
        const hasClasses = this.renderClassList();
        if (!hasClasses) return; // 如果没有班级，函数终止，不往下走

        // 2. 初始化右侧表单（默认关闭且禁用）
        this.initFormState();

        // 3. 绑定所有交互事件
        this.bindEvents();

        // 4. 与顶部下拉框联动：优先使用 getCurrentClass()，否则用第一个班级
        if (appData.classes.length > 0) {
            const targetClass = (logicUtils && logicUtils.getCurrentClass && logicUtils.getCurrentClass())
                || appData.classes[0].className;
            const isValid = targetClass && appData.classes.some(c => c.className === targetClass);
            const className = isValid ? targetClass : appData.classes[0].className;
            const targetEl = this.els.rewardCLsList.querySelector(`[data-classname="${className}"]`);
            this.selectClass(className, targetEl || this.els.rewardCLsList.firstElementChild);
        }
    },

    renderDefaultWorkspace() {
        if (appData.container && window.AppTemplates && window.AppTemplates.rewardConfig) {
            appData.container.innerHTML = window.AppTemplates.rewardConfig;
        } else {
            console.error("❌ 奖励设置渲染失败：未找到容器或模板！");
        }
    },

    // 第一步：渲染左侧班级
    renderClassList() {
        const classListWrapper = this.els.rewardCLsList;

        // 处理空状态
        if (!appData.classes || appData.classes.length === 0) {
            const cfg = EmptyStates.configs.noClassReward || EmptyStates.configs._default;
            classListWrapper.innerHTML = `<div class="empty-msg" style="padding: 20px; color: #999; text-align: center;">暂未设置班级</div>`;
            // 右侧用 EmptyStates 卡片
            if (this.els.rightPanel) {
                this.els.rightPanel.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;';
                this.els.rightPanel.innerHTML = EmptyStates.renderCard(cfg);
            }
            return false;
        }

        // 一次性注入拼接好的 HTML 字符串
        classListWrapper.innerHTML = logicUtils.buildClassListHTML();

        return true;
    },

    // 切换班级时的逻辑
    selectClass(className, targetElement) {
        this.currentClass = className;
        if (this.els.rightPanel) this.els.rightPanel.style.cssText = '';
        // 同步外部班级下拉框显示状态 (与顶部下拉框联动)
        logicUtils.syncTopClassSelect(className);
        // 样式高亮切换
        const allItems = this.els.rewardCLsList.querySelectorAll('.common_class_item');
        allItems.forEach(item => item.classList.remove('active'));
        if(targetElement) targetElement.classList.add('active');

        // 触发第四步：数据回显
        this.echoDataForClass(className);
    },

    // 第二步：默认关闭所有输入框
    initFormState() {
        const allRows = this.els.rightPanel.querySelectorAll('.rewardcfg_row');
        allRows.forEach(row => {
            const checkbox = row.querySelector('input[type="checkbox"]');
            const inputs = row.querySelectorAll('input:not([type="checkbox"])');
            
            // 强制初始化状态
            checkbox.checked = false;
            inputs.forEach(input => {
                input.disabled = true;
                input.value = ''; // 清空内容
                input.style.opacity = '0.5'; // 视觉上变灰
            });
        });
    },

    // 第三步：绑定 Checkbox 联动 和 保存事件
    bindEvents() {
        // 🌟 新增：左侧班级列表的事件委托
        this.els.rewardCLsList.addEventListener('click', (e) => {
            // closest 会从点击的元素向上寻找，确保点到内部文字也能命中外层 div
            const targetItem = e.target.closest('.common_class_item');
            
            if (targetItem) {
                const className = targetItem.dataset.classname;
                this.selectClass(className, targetItem);
            }
        });

        // 原有的：右侧面板 Checkbox 联动事件委托
        this.els.rightPanel.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                const row = e.target.closest('.rewardcfg_row');
                const inputs = row.querySelectorAll('input:not([type="checkbox"])');
                const isChecked = e.target.checked;

                inputs.forEach(input => {
                    input.disabled = !isChecked; 
                    input.style.opacity = isChecked ? '1' : '0.5';
                });
            }
        });

        // 绑定保存按钮
        if (this.els.rewardcontBtn) {
            this.els.rewardcontBtn.addEventListener('click', () => this.saveRewards('streak'));
        }
        if (this.els.rewardCumBtn) {
            this.els.rewardCumBtn.addEventListener('click', () => this.saveRewards('total'));
        }
    },

    // 回显逻辑（根据班级加载数据）
    echoDataForClass(className) {
        if (this.els.rightPanel) this.els.rightPanel.style.cssText = '';
        // 先重置所有表单为关闭、清空状态
        this.initFormState(); 

        const classData = appData.rewardSettings[className];
        if (!classData) return; // 该班级还没设置过奖励，保持重置状态即可

        // 如果有连续奖励数据，进行回显
        if (classData.streakRewards) {
            this.fillDataToCard(this.els.streakCard, classData.streakRewards);
        }

        // 如果有累计奖励数据，进行回显
        if (classData.totalRewards) {
            this.fillDataToCard(this.els.totalCard, classData.totalRewards);
        }
    },

    // 将数据填充到指定的卡片中
    fillDataToCard(cardEl, rewardsArray) {
        const rows = cardEl.querySelectorAll('.rewardcfg_row');
        
        rewardsArray.forEach((reward, index) => {
            if (index < rows.length) { // 防止数据关卡数大于页面 DOM 的行数
                const row = rows[index];
                const checkbox = row.querySelector('input[type="checkbox"]');
                const inputs = row.querySelectorAll('input:not([type="checkbox"])');
                
                // 打开 Checkbox，解除禁用
                checkbox.checked = true;
                inputs.forEach(input => {
                    input.disabled = false;
                    input.style.opacity = '1';
                });

                // 填充数据 (根据你的 inputs 顺序: [0]是天数/目标数, [1]是展示名, [2]是真实奖励)
                inputs[0].value = reward.days || '';
                inputs[1].value = reward.displayName || '';
                inputs[2].value = reward.rewardContent || '';
            }
        });
    },

    saveRewards(type) {
        if (!this.currentClass) {
            alert("请先选择一个班级！");
            return;
        }

        // 决定我们要抓取哪个卡片的数据
        const cardEl = type === 'streak' ? this.els.streakCard : this.els.totalCard;
        const rows = cardEl.querySelectorAll('.rewardcfg_row');
        
        let validData = [];
        let previousDays = 0; // 用于校验天数递增
        let hasError = false;
        let expectedLevel = 1; // 💡 新增：用于强制按顺序开启关卡

        rows.forEach((row, index) => {
            if (hasError) return; // 如果已经报错，跳过后续循环

            const isChecked = row.querySelector('input[type="checkbox"]').checked;
            
            if (isChecked) {
                // 🛑 核心新规：必须按顺序开启，不能跳关
                // index 是 0, 1, 2... 代表页面上的第 1, 2, 3 关
                if (index + 1 !== expectedLevel) {
                    alert(`⚠️ 必须按顺序设置奖励！请先开启并设置第 ${expectedLevel} 关。`);
                    hasError = true;
                    return;
                }

                const inputs = row.querySelectorAll('input:not([type="checkbox"])');
                const daysStr = inputs[0].value.trim();
                const displayName = inputs[1].value.trim();
                const rewardContent = inputs[2].value.trim();

                // 校验 1：单纯校验是否为空
                if (daysStr === '' || displayName === '' || rewardContent === '') {
                    alert(`第 ${expectedLevel} 关：已开启奖励，请填写完整内容或将其关闭！`);
                    hasError = true;
                    return;
                }

                // 校验 2：后端兜底判断是否为数字 (防止前端类型限制被绕过)
                const days = Number(daysStr); // 使用 Number 转换，比 parseInt 更严格
                if (isNaN(days) || days <= 0) {
                    alert(`第 ${expectedLevel} 关：目标数 "${daysStr}" 无效，必须填写大于 0 的纯数字！`);
                    hasError = true;
                    return;
                }

                // 校验 3：天数必须严格递增
                if (days <= previousDays) {
                    alert(`第 ${expectedLevel} 关：目标数 (${days}) 必须大于上一关 (${previousDays})！`);
                    hasError = true;
                    return;
                }

                // 通过所有校验，收集数据
                validData.push({
                    level: expectedLevel,
                    days: days,
                    displayName: displayName,
                    rewardContent: rewardContent
                });

                previousDays = days; // 更新上一关天数
                expectedLevel++;     // 💡 当前关卡验证通过，才允许下一关开启
            }
        });

        if (hasError) return; // 校验失败，中止保存

        // 保存到全局数据 (确保对象的层级存在)
        if (!appData.rewardSettings[this.currentClass]) {
            appData.rewardSettings[this.currentClass] = {};
        }

        if (type === 'streak') {
            appData.rewardSettings[this.currentClass].streakRewards = validData;
            logicUtils.showToastHTML(`<div class="cm-toast-title">连续奖励设置成功</div>`);
        } else {
            appData.rewardSettings[this.currentClass].totalRewards = validData;
            logicUtils.showToastHTML(`<div class="cm-toast-title">累计奖励设置成功</div>`);
        }

        // 标记数据已脏，方便系统知道有未保存到服务器的修改
        logicUtils.saveData();
        console.log("当前完整奖励数据：", appData.rewardSettings);
    }
};