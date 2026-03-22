window.logicClassManageClsList = {

    /**
     * 渲染班级列表
     */
    renderClassList() {
        // 从集中的 els getter 中解构出需要的 DOM 元素
        const { clsmagClassListContainer, studentContainer, clsTitle, clsTotal } = logicClassManage.els;

        if (!clsmagClassListContainer) return;

        // 每次渲染前先清空容器
        clsmagClassListContainer.innerHTML = '';

        // 1. 当班级列表为空的时候
        if (!appData.classes || appData.classes.length === 0) {
            logicClassManage.renderEmptyState('noClassClsManage');
            return;
        }

        const fragment = document.createDocumentFragment();

        // 与顶部下拉框联动：优先使用 getCurrentClass()，否则用第一个班级
        const targetClass = (logicUtils && logicUtils.getCurrentClass && logicUtils.getCurrentClass())
            || (appData.classes[0] && appData.classes[0].className);
        const isValidTarget = targetClass && appData.classes.some(c => c.className === targetClass);
        const initialClass = isValidTarget ? targetClass : appData.classes[0].className;

        appData.classes.forEach((classItem) => {
            const isActive = classItem.className === initialClass;
            const itemDiv = document.createElement("div");
            itemDiv.className = `common_class_item ${isActive ? 'active' : ''}`;
            
            // 1. 【无损结构】：提前准备好输入框，默认隐藏，保留原汁原味的 CSS 类名
            itemDiv.innerHTML = `
                <span class="clsmag_class_name_text">${classItem.className}</span>
                <input class="clsmag_class_input" type="text" value="${classItem.className}" style="display: none;">
                <div class="clsmag_class_actions">
                    <span class="clsmag_class_edit" title="修改班级">✏️</span>
                    <span class="clsmag_class_del" title="删除班级">❌</span>
                </div>
            `;

            // 2. 班级整体点击选中事件（改用 mousedown）
            itemDiv.addEventListener("mousedown", (e) => {
                if (e.target.closest('.clsmag_class_actions') || e.target.tagName === 'INPUT') return;
                const allItems = clsmagClassListContainer.querySelectorAll('.common_class_item');
                allItems.forEach(el => el.classList.remove('active'));
                itemDiv.classList.add('active');
                logicClassManageStuList.renderStudentList(classItem.className);
            });

            // 3. 删除班级事件（必须加上 preventDefault 阻止焦点乱跑）
            const delBtn = itemDiv.querySelector(".clsmag_class_del");
            if (!delBtn) {
                console.error("clsmag_class_del 未加载");
                return;
            }
            delBtn.addEventListener("mousedown", (e) => {
                e.preventDefault(); // 关键：阻断失焦风暴
                e.stopPropagation();
                this.deleteClass(classItem.className);
            });

            // 4. 修改班级事件（点击小笔）
            const editBtn = itemDiv.querySelector(".clsmag_class_edit");
            if (!editBtn) {
                console.error("clsmag_class_edit 未加载");
                return;
            }
            editBtn.addEventListener("mousedown", (e) => {
                e.preventDefault(); // 【核心魔法】：阻止当前焦点丢失，抢先执行！
                e.stopPropagation();
                
                // 顺便触发选中当前班级的逻辑
                const allItems = clsmagClassListContainer.querySelectorAll('.common_class_item');
                allItems.forEach(el => el.classList.remove('active'));
                itemDiv.classList.add('active');
                logicClassManageStuList.renderStudentList(classItem.className);

                const textSpan = itemDiv.querySelector(".clsmag_class_name_text");
                const inputDom = itemDiv.querySelector(".clsmag_class_input");
                const actionsDiv = itemDiv.querySelector(".clsmag_class_actions");
                if (!textSpan || !inputDom || !actionsDiv) return;
                // 切换显隐
                textSpan.style.display = "none";
                editBtn.style.display = "none";
                // 【修复下划线】：设为空字符串，让它完美继承你原本写的 CSS 样式
                inputDom.style.display = ""; 
                actionsDiv.style.display = "flex"; 

                inputDom.focus();
                inputDom.select();

                // 保存逻辑（直接覆盖 onblur 和 onkeydown 防止重复绑定）
                inputDom.onblur = () => {
                    const newName = inputDom.value.replace(/\s+/g, '');  // 先捕获，避免 DOM 被销毁后读不到
                    
                    // 【关键防御】：如果名字没变，只恢复当前元素的 UI，绝对不触发全局 renderClassList！
                    if (!newName || classItem.className === newName) {
                        textSpan.style.display = "";
                        editBtn.style.display = "";
                        inputDom.style.display = "none";
                        actionsDiv.style.display = ""; 
                        inputDom.value = classItem.className; // 兜底恢复原值
                        return;
                    }
                    // 【优化】：延迟执行，让当前点击（切换班级/编辑/删除）先完成，避免目标元素被销毁
                    setTimeout(() => {
                        this.updateClassName(classItem.className, newName);
                    }, 0);
                };

                inputDom.onkeydown = (evt) => {
                    if (evt.key === "Enter") inputDom.blur();
                };
            });

            fragment.appendChild(itemDiv);
        });

        clsmagClassListContainer.appendChild(fragment);

        // 初始化渲染完成后，主动触发一次选中班级的学生渲染（与顶部下拉框联动）
        logicClassManageStuList.renderStudentList(initialClass);
    },

    /**
     * 修改班级名称：同步更新 classes、students、assignments、submissions、revokeLog、rewardSettings
     */
    updateClassName(oldName, newName) {
        if (!newName || oldName === newName) {
            this.renderClassList();
            return;
        }
        // 若班级已被删除（例如用户先点了删除），则忽略
        if (!appData.classes.some(c => c.className === oldName)) {
            this.renderClassList();
            return;
        }
        // 重复校验：新名称不能与已有班级重名
        if (appData.classes.some(c => c.className === newName)) {
            alert(`班级"${newName}"已存在，请勿重复！`);
            this.renderClassList();
            return;
        }
        // 字数限制（与创建班级一致）
        if (newName.length > 7) {
            alert("班级名称不能超过7个字！");
            this.renderClassList();
            return;
        }

        // 1. 更新 classes
        const classItem = appData.classes.find(c => c.className === oldName);
        if (classItem) classItem.className = newName;

        // 2. 更新 students 中关联的 className
        appData.students.forEach(s => {
            if (s.className === oldName) s.className = newName;
        });

        // 3. 更新 assignments（一级 key 为班级名）
        if (appData.assignments[oldName] !== undefined) {
            appData.assignments[newName] = appData.assignments[oldName];
            delete appData.assignments[oldName];
        }

        // 4. 更新 submissions（一级 key 为班级名）
        if (appData.submissions[oldName] !== undefined) {
            appData.submissions[newName] = appData.submissions[oldName];
            delete appData.submissions[oldName];
        }

        // 5. 更新 revokeLog（一级 key 为班级名）
        if (appData.revokeLog[oldName] !== undefined) {
            appData.revokeLog[newName] = appData.revokeLog[oldName];
            delete appData.revokeLog[oldName];
        }

        // 6. 更新 rewardSettings（一级 key 为班级名）
        if (appData.rewardSettings[oldName] !== undefined) {
            appData.rewardSettings[newName] = appData.rewardSettings[oldName];
            delete appData.rewardSettings[oldName];
        }

        logicUtils.saveData();
        logicUtils.syncTopClassSelect(newName);
        logicUtils.initMacaronSelect();
        this.renderClassList();
        logicUtils.showToastHTML(`<div class="cm-toast-title">班级已由 [${oldName}] 修改为 [${newName}]</div>`);
    },

    /**
     * 删除班级：从 classes、students、assignments、submissions、revokeLog、rewardSettings 中全部移除
     */
    deleteClass(className) {
        if (!confirm(`确定要删除班级【${className}】吗？\n\n删除了无法恢复，请慎重。`)) {
            return;
        }

        // 1. 从 classes 中移除
        appData.classes = appData.classes.filter(c => c.className !== className);

        // 2. 从 students 中移除该班级的所有学生
        appData.students = appData.students.filter(s => s.className !== className);

        // 3. 删除 assignments 中该班级的数据
        if (appData.assignments[className] !== undefined) {
            delete appData.assignments[className];
        }

        // 4. 删除 submissions 中该班级的数据
        if (appData.submissions[className] !== undefined) {
            delete appData.submissions[className];
        }

        // 5. 删除 revokeLog 中该班级的数据
        if (appData.revokeLog[className] !== undefined) {
            delete appData.revokeLog[className];
        }

        // 6. 删除 rewardSettings 中该班级的数据
        if (appData.rewardSettings[className] !== undefined) {
            delete appData.rewardSettings[className];
        }

        logicUtils.saveData();
        // 若删除的是当前选中班级，切换到剩余第一个班级
        const nextClass = appData.classes.length > 0 ? appData.classes[0].className : null;
        logicUtils.syncTopClassSelect(nextClass);
        logicUtils.initMacaronSelect();
        this.renderClassList();
        logicUtils.showToastHTML(`<div class="cm-toast-title">班级 [${className}] 已删除</div>`);
    }

};