
window.logicHwcal.center = {
    hwcal_lastSelectedIndex: null,
    hasDragged: false, // 🌟 新增：用来区分用户是在“点击”还是在“拖拽框选”

    renderCalendarGrid() {
        const { hwcalCalendarGrid, hwcalWrapper } = logicHwcal.els;
        if (!hwcalCalendarGrid || !logicHwcal.state.currentMonth || !logicHwcal.state.currentClass) return;
        hwcalCalendarGrid.style.cssText = '';  // 清除空状态残留样式
        
        hwcalCalendarGrid.innerHTML = '';

        const [yearStr, monthStr] = logicHwcal.state.currentMonth.split('-');
        const year = parseInt(yearStr, 10);
        const month = parseInt(monthStr, 10);

        const totalDays = new Date(year, month, 0).getDate();
        const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
        const paddingDays = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

        for (let i = 0; i < paddingDays; i++) {
            const padDiv = document.createElement('div');
            hwcalCalendarGrid.appendChild(padDiv);
        }

        const weekMap = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
        const monthData = appData.assignments?.[logicHwcal.state.currentClass]?.[logicHwcal.state.currentMonth] || {};

        for (let day = 1; day <= totalDays; day++) {
            const dateStr = `${yearStr}-${monthStr}-${String(day).padStart(2, '0')}`; 
            const displayDate = `${monthStr}-${String(day).padStart(2, '0')}`;      
            const currentWeekDay = new Date(year, month - 1, day).getDay();
            const weekDayStr = weekMap[currentWeekDay];

            const card = document.createElement('div');
            card.className = 'hwcal_day_card'; 
            card.setAttribute('data-day', dateStr);

            const dayData = monthData[dateStr];
            let contentHtml = '';

            if (!dayData) {
                card.classList.add('hwcal_day_card_unset');
                contentHtml = '未设置';
            } else if (dayData.dayType === 0) {
                card.classList.add('hwcal_day_card_rest');
                contentHtml = '休息日';
            } else if (dayData.dayType === 1) {
                const taskCount = dayData.tasks ? dayData.tasks.length : 0;
                contentHtml = `共${taskCount}项`;
            }

            card.innerHTML = `
                <div class="hwcal_day_top">
                    <span class="hwcal_day_date">${displayDate}</span>
                </div>
                <div class="hwcal_day_content">${contentHtml}</div>
                <div class="hwcal_day_weekday">${weekDayStr}</div>
            `;

            card.addEventListener('click', () => {
                if (hwcalWrapper && hwcalWrapper.classList.contains("hwcal_batch_mode")) return;

                const allCards = hwcalCalendarGrid.querySelectorAll('[data-day]');
                allCards.forEach(c => c.classList.remove('hwcal_day_card_selected'));
                card.classList.add('hwcal_day_card_selected');

                logicHwcal.right.renderSettingsPanel(dateStr, dayData); 
            });

            hwcalCalendarGrid.appendChild(card);
        }

        // 绑定单点和 Shift 连选
        logicHwcal.center.bindBatchEvents();
    },

    initBatchMode() {
        const { hwcalWrapper, hwcalBatchBtn, hwcalBatchExit, hwcalBatchToolbar } = logicHwcal.els;

        logicHwcal.center.hwcal_lastSelectedIndex = null;

        if (!hwcalWrapper || !hwcalBatchBtn || !hwcalBatchToolbar) return;

        hwcalBatchBtn.addEventListener("click", () => {
            logicHwcal.state.previousSelectedDate = logicHwcal.state.currentSelectedDate;
            hwcalWrapper.classList.add("hwcal_batch_mode");
            hwcalBatchToolbar.classList.add("hwcal_batch_toolbar_show");
            
            logicHwcal.right.renderBatchInitState(); 
        });

        if (hwcalBatchExit) {
            hwcalBatchExit.addEventListener("click", () => {
                hwcalWrapper.classList.remove("hwcal_batch_mode");
                hwcalBatchToolbar.classList.remove("hwcal_batch_toolbar_show");

                document.querySelectorAll("[data-day]").forEach((card) => {
                    card.classList.remove("hwcal_batch_selected");
                });

                logicHwcal.center.hwcal_lastSelectedIndex = null;
                logicHwcal.center.updateBatchCount();

                if (logicHwcal.state.previousSelectedDate) {
                    const prevCard = document.querySelector(`.hwcal_day_card[data-day="${logicHwcal.state.previousSelectedDate}"]`);
                    if (prevCard) {
                        prevCard.click(); 
                    } else {
                        logicHwcal.right.renderSettingsPanel(null);
                    }
                } else {
                    logicHwcal.right.renderSettingsPanel(null);
                }
            });
        }
        
        // 🌟 初始化时，全局绑定一次鼠标拖拽逻辑
        logicHwcal.center.bindDragSelection();
    },

    bindBatchUpdateBtn() {
        const batchUpdBtn = document.getElementById('hwcalBatchUpdBtn');
        if (!batchUpdBtn) return;

        batchUpdBtn.addEventListener('click', () => {
            const selectedCards = document.querySelectorAll('.hwcal_day_card.hwcal_batch_selected');
            if (selectedCards.length === 0) {
                alert("请先在左侧日历中勾选要批量设置的日期！");
                return;
            }
            logicHwcal.right.renderSettingsPanel("BATCH_MODE");
        });
    },

    bindBatchEvents() {
        const { hwcalWrapper } = logicHwcal.els;
        const cards = Array.from(document.querySelectorAll("[data-day]"));

        cards.forEach((card, index) => {
            card.addEventListener("click", (e) => {
                if (!hwcalWrapper.classList.contains("hwcal_batch_mode")) return;

                // 🌟 核心拦截：如果是框选松开鼠标导致的 click，直接 return，防止抵消选中状态！
                if (logicHwcal.center.hasDragged) return;

                if (e.shiftKey && logicHwcal.center.hwcal_lastSelectedIndex !== null) {
                    const start = Math.min(logicHwcal.center.hwcal_lastSelectedIndex, index);
                    const end = Math.max(logicHwcal.center.hwcal_lastSelectedIndex, index);

                    for (let i = start; i <= end; i++) {
                        cards[i].classList.add("hwcal_batch_selected");
                    }
                } else {
                    card.classList.toggle("hwcal_batch_selected");
                }

                logicHwcal.center.hwcal_lastSelectedIndex = index;
                logicHwcal.center.updateBatchCount();
            });
        });
    },

    updateBatchCount() {
        const { hwcalBatchCount } = logicHwcal.els;
        if (!hwcalBatchCount) return;
        const selected = document.querySelectorAll(".hwcal_batch_selected").length;
        hwcalBatchCount.innerText = selected;
    },

    /* =========================
       🌟 大活：鼠标拖拽框选核心逻辑
    ========================= */
    bindDragSelection() {
        const grid = document.getElementById('hwcalCalendarGrid');
        if (!grid) return;

        let isDragging = false;
        let startX, startY;
        
        // 创建选区框并放入 body
        let selectionBox = document.createElement('div');
        selectionBox.className = 'hwcal_selection_box';
        document.body.appendChild(selectionBox);

        // 记录拖拽开始前已经被选中的卡片（为了实现叠加选中）
        let preDragSelected = new Set();

        grid.addEventListener('mousedown', (e) => {
            const { hwcalWrapper } = logicHwcal.els;
            if (!hwcalWrapper || !hwcalWrapper.classList.contains("hwcal_batch_mode")) return;
            if (e.button !== 0) return; // 必须是鼠标左键

            isDragging = true;
            logicHwcal.center.hasDragged = false; // 初始设为没有发生实质性拖拽
            startX = e.clientX;
            startY = e.clientY;

            // 初始化框的位置和大小
            selectionBox.style.left = startX + 'px';
            selectionBox.style.top = startY + 'px';
            selectionBox.style.width = '0px';
            selectionBox.style.height = '0px';
            selectionBox.style.display = 'block';

            // 快照：记录当前已经被选中的卡片
            preDragSelected.clear();
            document.querySelectorAll('.hwcal_batch_selected').forEach(el => {
                preDragSelected.add(el);
            });
        });

        // 鼠标移动用 document 监听，防止鼠标滑出网格区域导致框卡住
        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            // 移动超过 3 像素，才判定为实质性的“拖拽框选”，而不是手抖的点击
            if (Math.abs(e.clientX - startX) > 3 || Math.abs(e.clientY - startY) > 3) {
                logicHwcal.center.hasDragged = true;
            }

            if (!logicHwcal.center.hasDragged) return;

            e.preventDefault(); // 阻止浏览器默认的文本选中行为，这会干扰拖拽

            // 计算当前坐标和宽高 (兼容向左上角反向拖拽)
            const currentX = e.clientX;
            const currentY = e.clientY;
            const left = Math.min(startX, currentX);
            const top = Math.min(startY, currentY);
            const width = Math.abs(currentX - startX);
            const height = Math.abs(currentY - startY);

            selectionBox.style.left = left + 'px';
            selectionBox.style.top = top + 'px';
            selectionBox.style.width = width + 'px';
            selectionBox.style.height = height + 'px';

            // 碰撞检测：判断框和哪些卡片重叠了
            const boxRect = selectionBox.getBoundingClientRect();
            const cards = document.querySelectorAll('.hwcal_day_card');

            cards.forEach((card, index) => {
                const cardRect = card.getBoundingClientRect();
                
                // 碰撞检测算法：选区框的上下左右有没有和卡片的上下左右交叉
                const isIntersecting = !(
                    boxRect.right < cardRect.left ||
                    boxRect.left > cardRect.right ||
                    boxRect.bottom < cardRect.top ||
                    boxRect.top > cardRect.bottom
                );

                if (isIntersecting) {
                    card.classList.add('hwcal_batch_selected');
                    // 更新一下最后选中索引，框选完之后还能接力 Shift 连选！
                    logicHwcal.center.hwcal_lastSelectedIndex = index; 
                } else {
                    // 如果没有相交，且它本来就不在拖拽前的选中快照里，就取消选中
                    if (!preDragSelected.has(card)) {
                        card.classList.remove('hwcal_batch_selected');
                    }
                }
            });
            logicHwcal.center.updateBatchCount();
        });

        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                selectionBox.style.display = 'none';
                
                // 延迟 50ms 清除 hasDragged 标记
                // 因为 mouseup 触发后，浏览器还会触发一次 click 事件
                // 这 50ms 就是用来在 click 里拦截用的，拦截完再恢复
                setTimeout(() => {
                    logicHwcal.center.hasDragged = false;
                }, 50);
            }
        });
    }
};