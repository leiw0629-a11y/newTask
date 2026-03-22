window.logicRewardLog = {

    // 记录当前选中的班级
    currentClass: null,

    get els() {
        return {
            classList: document.getElementById('rewardlogCLassList'),
            rightPanel: document.getElementById('rewardlogMain')  // 右侧主区域
        };
    },

    init() {
        // 1. 基础模板渲染
        if (appData.container && window.AppTemplates && window.AppTemplates.rewardLog) {
            appData.container.innerHTML = window.AppTemplates.rewardLog;
            console.log("✅ 撤销日志渲染成功！");
            
            // 2. 渲染班级列表
            const hasClasses = this.renderClassList();
            
            if (hasClasses) {
                // 3. 绑定事件
                this.bindEvents();

                // 4. 与顶部下拉框联动：优先使用 getCurrentClass()，否则用第一个班级
                if (appData.classes.length > 0) {
                    const targetClass = (logicUtils && logicUtils.getCurrentClass && logicUtils.getCurrentClass())
                        || appData.classes[0].className;
                    const isValid = targetClass && appData.classes.some(c => c.className === targetClass);
                    const className = isValid ? targetClass : appData.classes[0].className;
                    const targetEl = this.els.classList.querySelector(`[data-classname="${className}"]`);
                    this.selectClass(className, targetEl || this.els.classList.firstElementChild);
                }
            }
        } else {
            console.error("❌ 撤销日志渲染失败：未找到容器或模板！");
        }
    },

    // 渲染左侧班级列表
    renderClassList() {
        const classListWrapper = this.els.classList;
    
        // 处理空状态
        if (!appData.classes || appData.classes.length === 0) {
            const cfg = EmptyStates.configs.noClassRewardLog || EmptyStates.configs._default;
            classListWrapper.innerHTML = `<div class="empty-msg" style="padding: 20px; color: #999; text-align: center;">暂未设置班级</div>`;
            // 右侧用 EmptyStates 卡片
            if (this.els.rightPanel) {
                this.els.rightPanel.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;';
                this.els.rightPanel.innerHTML = EmptyStates.renderCard(cfg);
            }
            return false;
        }
    
        classListWrapper.innerHTML = logicUtils.buildClassListHTML();
    
        return true;
    },

    // 绑定事件（事件委托）
    bindEvents() {
        this.els.classList.addEventListener('click', (e) => {
            // 利用 closest 确保点到文字也能正确命中 div
            const targetItem = e.target.closest('.common_class_item');
            
            if (targetItem) {
                const className = targetItem.dataset.classname;
                this.selectClass(className, targetItem);
            }
        });
    },

    // 预留的班级点击/切换事件函数
    selectClass(className, targetElement) {
        this.currentClass = className;
        // 同步外部班级下拉框显示状态 (与顶部下拉框联动)
        logicUtils.syncTopClassSelect(className);   
        // 切换高亮样式
        const allItems = this.els.classList.querySelectorAll('.common_class_item');
        allItems.forEach(item => item.classList.remove('active'));
        if (targetElement) {
            targetElement.classList.add('active');
        }

        // TODO: 在这里编写后续逻辑
        console.log(`👉 切换到班级: ${className}，准备加载对应的撤销日志数据...`);
        this.loadLogDataForClass(className); 
    },

    loadLogDataForClass(className) {
        if (this.els.rightPanel) this.els.rightPanel.style.cssText = '';
    }
};