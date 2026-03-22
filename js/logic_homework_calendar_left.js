window.logicHwcal.left = {
    renderClassList() {
        const { hwCLassList } = logicHwcal.els;
        if (!hwCLassList) return;
        hwCLassList.style.cssText = '';  // 清除空状态残留样式
        
        // 使用公有方法直接注入纯文本 HTML
        hwCLassList.innerHTML = logicUtils.buildClassListHTML();

        // 注入完成后，找到当前状态对应的班级，手动加上 active 高亮
        const currentItem = hwCLassList.querySelector(`[data-classname="${logicHwcal.state.currentClass}"]`);
        if (currentItem) {
            currentItem.classList.add('active');
        }
        this.bindClassListEvents();
    },

    // 2. 新增：班级列表的事件委托
    bindClassListEvents() {
        const { hwCLassList } = logicHwcal.els;
        if (!hwCLassList) return;

        hwCLassList.addEventListener('click', (e) => {
            const item = e.target.closest('.common_class_item');
            if (!item) return;

            const clickedClass = item.dataset.classname;

            // 如果点击的是当前已选中的班级，直接 return 拦截
            if (logicHwcal.state.currentClass === clickedClass) return; 
            
            // 同步外部班级下拉框显示状态 (与顶部下拉框联动)
            logicUtils.syncTopClassSelect(clickedClass);
            // 切换样式
            Array.from(hwCLassList.children).forEach(child => child.classList.remove('active'));
            item.classList.add('active');

            // 核心逻辑：更新全局状态，并触发左侧下拉框和中间日历网格重绘
            logicHwcal.state.currentClass = clickedClass;
            logicHwcal.left.renderMonthDropdown();
            logicHwcal.center.renderCalendarGrid(); 
        });
    },

    renderMonthDropdown() {
        const { hwcalMonthDropdown, hwcalMonthText, hwcalClsTitle } = logicHwcal.els;
        if (!hwcalMonthDropdown || !hwcalMonthText) return;

        const now = new Date();
        const curYear = now.getFullYear();
        const curMonth = now.getMonth() + 1; 
        
        const formatYM = (y, m) => `${y}-${String(m).padStart(2, '0')}`;
        const formatDisplay = (ym) => {
            const [y, m] = ym.split('-');
            return `${y}年${parseInt(m)}月`;
        };

        const currentMonthStr = formatYM(curYear, curMonth);
        let validMonths = new Set([currentMonthStr]);

        const lastDayOfThisMonth = new Date(curYear, curMonth, 0).getDate();
        if (lastDayOfThisMonth - now.getDate() <= 5) {
            let nextM = curMonth + 1;
            let nextY = curYear;
            if (nextM > 12) {
                nextM = 1;
                nextY++;
            }
            validMonths.add(formatYM(nextY, nextM));
        }

        const classAssignments = appData.assignments[logicHwcal.state.currentClass] || {};
        Object.keys(classAssignments).forEach(ym => {
            const monthData = classAssignments[ym];
            let hasHomework = false;
            for (let day in monthData) {
                if (monthData[day].tasks && monthData[day].tasks.length > 0) {
                    hasHomework = true;
                    break;
                }
            }
            if (hasHomework) validMonths.add(ym);
        });

        const sortedMonths = Array.from(validMonths).sort((a, b) => b.localeCompare(a));

        if (!sortedMonths.includes(logicHwcal.state.currentMonth)) {
            logicHwcal.state.currentMonth = currentMonthStr; 
        }

        hwcalMonthText.innerText = formatDisplay(logicHwcal.state.currentMonth);
        if (hwcalClsTitle) {
            hwcalClsTitle.innerText = `${logicHwcal.state.currentClass}${formatDisplay(logicHwcal.state.currentMonth)}`;
        }

        hwcalMonthDropdown.innerHTML = '';
        sortedMonths.forEach(ym => {
            const item = document.createElement('div');
            item.className = 'common_class_item hwcal_month_dropdown_item';
            
            if (ym === logicHwcal.state.currentMonth) {
                item.classList.add('active', 'hwcal_month_dropdown_active');
            }
            item.innerText = formatDisplay(ym);

            item.addEventListener('click', (e) => {
                e.stopPropagation();
                Array.from(hwcalMonthDropdown.children).forEach(child => child.classList.remove('active', 'hwcal_month_dropdown_active'));
                item.classList.add('active', 'hwcal_month_dropdown_active');

                logicHwcal.state.currentMonth = ym;
                hwcalMonthText.innerText = item.innerText;
                if (hwcalClsTitle) {
                    hwcalClsTitle.innerText = `${logicHwcal.state.currentClass}${item.innerText}`;
                }

                hwcalMonthDropdown.classList.remove('show');
                logicHwcal.center.renderCalendarGrid(); // 调度中间重绘
            });

            hwcalMonthDropdown.appendChild(item);
        });
    },

    /** 绑定月份触发器的点击事件（展开/收起下拉框） */
    bindMonthTriggerEvents() {
        const { hwcalMonthTrigger } = logicHwcal.els;
        if (!hwcalMonthTrigger) return;
        hwcalMonthTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            logicHwcal.left.toggleMonthDropdown(e);
        });
    },

    calcInitialMonth() {
        const now = new Date();
        let targetYear = now.getFullYear();
        let targetMonth = now.getMonth() + 1; 
        return `${targetYear}-${String(targetMonth).padStart(2, '0')}`;
    },

    toggleMonthDropdown(event) {
        if (event) event.stopPropagation(); 
        const { hwcalMonthDropdown } = logicHwcal.els;
        if (hwcalMonthDropdown) {
            hwcalMonthDropdown.classList.toggle('show');
        }
    },

    selectMonth(element, event) {
        if (event) event.stopPropagation();
        const { hwcalMonthDropdown, hwcalMonthText } = logicHwcal.els;
        const items = document.querySelectorAll('.hwcal_month_dropdown_item');

        items.forEach(i => i.classList.remove('hwcal_month_dropdown_active'));
        element.classList.add('hwcal_month_dropdown_active');

        if (hwcalMonthText) {
            hwcalMonthText.innerText = element.innerText; 
        }

        if (hwcalMonthDropdown) {
            hwcalMonthDropdown.classList.remove('show');
        }
    }
};