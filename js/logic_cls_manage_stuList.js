window.logicClassManageStuList = {

    /**
     * 渲染对应班级的学生列表
     * @param {string} className 班级名称
     */
    renderStudentList(className) {
        const studentContainer = document.getElementById("clsmagStudentContainer");
        const headerTitle = document.querySelector(".clsmag_student_header .clsmag_panel_title");

        // 如果容器不存在，或者由于某种原因传入了空类名，直接拦截（防错兜底）
        if (!studentContainer || !className) return;
        studentContainer.style.cssText = '';
        studentContainer.innerHTML = '';

        // 同步外部班级下拉框显示状态 (与顶部下拉框联动)
        logicUtils.syncTopClassSelect(className);
        // 1. 过滤当前选上班级的学生数据
        const currentClassStudents = appData.students.filter(s => s.className === className);

        // 2. 动态更新头部：班级名称 和 人数
        if (headerTitle) {
            headerTitle.innerHTML = `<span><span class="clsmag_current_class">${className}</span>·(<span> ${currentClassStudents.length}人</span>)</span>`;
        }

        // 3. 如果该班级下暂时没有学生（防空处理）
        if (currentClassStudents.length === 0) {
            studentContainer.innerHTML = `<div style="text-align: center; color: #999; padding: 30px 0; font-size: 14px;">暂无学生，请点击右上角新增</div>`;
            return;
        }

        // 4. 渲染学生胶囊
        const fragment = document.createDocumentFragment();
        
        currentClassStudents.forEach(student => {
            const chipDiv = document.createElement("div");
            chipDiv.className = "clsmag_student_chip";
            
            // 1. 【无损结构】：提前写好 span 和 input，用 display 控制显隐
            chipDiv.innerHTML = `
                <span class="clsmag_student_name" title="点击修改">${student.studentName}</span>
                <input class="clsmag_student_input" type="text" value="${student.studentName}" style="display: none;">
                <button class="clsmag_student_delete" data-name="${student.studentName}">×</button>
            `;

            const nameSpan = chipDiv.querySelector(".clsmag_student_name");
            const inputDom = chipDiv.querySelector(".clsmag_student_input");
            const deleteBtn = chipDiv.querySelector(".clsmag_student_delete");

            // 【事件绑定 1】：红叉删除事件 (改为 mousedown 并阻止失焦)
            deleteBtn.addEventListener("mousedown", (e) => {
                e.preventDefault(); // 关键：防止触发其他输入框的 blur
                e.stopPropagation(); 
                this.deleteStudent(className, student.studentName);
            });

            // 【事件绑定 2】：点击名字变成输入框 (改为 mousedown)
            nameSpan.addEventListener("mousedown", (e) => {
                e.preventDefault(); // 抢先触发，阻断失焦风暴
                e.stopPropagation();

                // 切换到编辑态
                chipDiv.classList.add("clsmag_student_chip_editing");
                nameSpan.style.display = "none";
                inputDom.style.display = ""; // 继承原有的 CSS 样式
                
                inputDom.focus();
                inputDom.select();

                // 核心：处理回车或失焦保存
                inputDom.onblur = () => {
                    const newName = inputDom.value.replace(/\s+/g, '');
                    
                    // 【关键防御】：如果没变或者清空了，直接恢复 UI 形态，绝对不触发重新渲染！
                    if (!newName || student.studentName === newName) {
                        chipDiv.classList.remove("clsmag_student_chip_editing");
                        nameSpan.style.display = "";
                        inputDom.style.display = "none";
                        inputDom.value = student.studentName; // 兜底恢复原值
                        return;
                    }

                    // 名字真正改变了，才调用更新函数
                    this.updateStudentName(className, student.studentName, newName);
                };

                inputDom.onkeydown = (evt) => {
                    if (evt.key === "Enter") {
                        inputDom.blur(); // 回车主动触发失焦
                    }
                };
            });

            fragment.appendChild(chipDiv);
        });

        studentContainer.appendChild(fragment);
    },

    /**
     * 新增学生胶囊及保存逻辑
     */
    addNewStudentChip(studentContainer) {
        if (!studentContainer) return;

        // 1. 获取当前正在查看的班级名称
        const currentClassEl = document.querySelector(".clsmag_current_class");
        if (!currentClassEl) {
            alert("请先选择或创建一个班级！");
            return;
        }
        const currentClassName = currentClassEl.textContent.trim();

        // 2. 防止重复创建多个空胶囊
        const existingDraft = studentContainer.querySelector(".clsmag_student_chip_new");
        if (existingDraft) {
            const existingInput = existingDraft.querySelector(".clsmag_student_input");
            if (existingInput) existingInput.focus();
            return;
        }

        // 3. 创建输入态胶囊
        const chip = document.createElement("div");
        chip.className = "clsmag_student_chip clsmag_student_chip_editing clsmag_student_chip_new";

        // 注意：这里加上了 maxlength="4" 限制最多输入4个字
        chip.innerHTML = `
            <input
                class="clsmag_student_input"
                type="text"
                placeholder="输入姓名"
                maxlength="4" 
                style="text-align: center;"
            >
            <button
                class="clsmag_student_delete"
                type="button"
                title="取消新增"
            >×</button>
        `;

        // 插入到最前面（如果想插到最后面，可以改成 studentContainer.appendChild(chip)）
        studentContainer.prepend(chip);

        const input = chip.querySelector(".clsmag_student_input");
        const cancelBtn = chip.querySelector(".clsmag_student_delete");

        if (input) {
            input.focus();
        }

        // 标记是否已经处理过保存（防止 blur 和 Enter 触发两次）
        let isProcessed = false;

        // 4. 核心保存逻辑
        const handleSave = () => {
            if (isProcessed) return;

            // 再次用正则清理可能的脏数据
            const newName = input.value.replace(/\s+/g, '');

            // 如果没输入内容，直接移除胶囊
            if (!newName) {
                isProcessed = true;
                chip.remove();
                return;
            }

            // 查重：同班级内学生姓名不能重复
            const isExist = appData.students.some(s => s.className === currentClassName && s.studentName === newName);
            if (isExist) {
                alert(`该班级中已存在名为“${newName}”的学生，请勿重复添加！`);
                // 清空输入框让用户重新输
                input.value = '';
                input.focus(); 
                return;
            }

            isProcessed = true;

            // 校验通过，写入全局数据
            appData.students.push({
                className: currentClassName,
                studentName: newName
            });
            logicUtils.saveData();
            logicUtils.showToastHTML(`
				<div class="cm-toast-title">成功将学生 [${newName}] 加入班级 [${currentClassName}]</div>
			`);
            // 重新渲染右侧学生列表（会自动刷新总人数并生成常规胶囊）
            this.renderStudentList(currentClassName);
        };

        // 5. 事件绑定
        // 绑定失焦事件
        input.addEventListener("blur", handleSave);

        // 绑定回车事件
        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                input.blur(); // 回车主动触发失焦，统一走 blur 里的 handleSave
            }
        });

        // 绑定取消按钮 (使用 mousedown 抢在 input 的 blur 之前触发，体验更好)
        if (cancelBtn) {
            cancelBtn.addEventListener("mousedown", (e) => {
                e.preventDefault(); // 阻止焦点转移，防止触发 input 的 blur
                isProcessed = true;
                chip.remove();
            });
        }
    },

    /**
     * 修改学生姓名的空函数
     */
    updateStudentName(className, oldName, newName) {
        if (!newName || oldName === newName) {
            // 如果名字没变或者清空了，直接重新渲染恢复原状
            this.renderStudentList(className);
            return;
        }
        // 同班级不能重复：排除当前修改的这条，检查是否已存在同名
        const isDuplicate = appData.students.some(
            s => s.className === className && s.studentName === newName
        );
        if (isDuplicate) {
            alert(`该班级中已存在名为“${newName}”的学生，请勿重复！`);
            this.renderStudentList(className);
            return;
        }

        // 1. 修改 students
        const stu = appData.students.find(s => s.className === className && s.studentName === oldName);
        if (!stu) {
            alert(`未找到学生 [${className}] ${oldName}，请确认后重试`);
            this.renderStudentList(className);
            return;
        }
        stu.studentName = newName;

        // 2. 修改 submissions
        this._forEachSubmissionByStudent(className, oldName, (dateData) => {
            if (dateData[newName]) {
                dateData[newName] = dateData[newName].concat(dateData[oldName]);
            } else {
                dateData[newName] = dateData[oldName];
            }
            delete dateData[oldName];
        });
        // 3. 修改 revokeLog
        this._forEachRevokeLogByStudent(className, oldName, (item) => {
            item.studentName = newName;
        });

        logicUtils.saveData();
        logicUtils.showToastHTML(`<div class="cm-toast-title">已将 [${oldName}] 修改为 [${newName}]</div>`);
        this.renderStudentList(className);
    },

   
    /**
     * 删除学生
     */
    deleteStudent(className, studentName) {
        
        if (!confirm(`确定要删除学生【${studentName}】吗？\n\n将同时删除该学生的所有提交记录和撤销日志，且无法恢复，请慎重。`)) {
            return;
        }
        // 1. 从 students 中删除
        appData.students = appData.students.filter(
            s => !(s.className === className && s.studentName === studentName)
        );

        // 2. 删除 submissions 中该学生的所有记录
        this._forEachSubmissionByStudent(className, studentName, (dateData) => {
            delete dateData[studentName];
        });

        // 3. 删除 revokeLog 中该学生的所有记录
        this._forEachRevokeLogByStudent(className, studentName, () => false);

        logicUtils.saveData();
        logicUtils.showToastHTML(`<div class="cm-toast-title">已删除学生 [${studentName}]</div>`);
        this.renderStudentList(className);
    },

    /**
     * 遍历某班级某学生在 submissions 中的所有记录
     * @param {string} className 班级名
     * @param {string} studentName 学生名
     * @param {function} callback 回调 (dateData) => void，dateData 即 submissions[className][month][date]
     */
    _forEachSubmissionByStudent(className, studentName, callback) {
        const classSub = appData.submissions[className];
        if (!classSub) return;
        for (const monthStr of Object.keys(classSub)) {
            const monthData = classSub[monthStr];
            for (const dateStr of Object.keys(monthData)) {
                const dateData = monthData[dateStr];
                if (!dateData || typeof dateData !== 'object' || dateData[studentName] === undefined) continue;
                callback(dateData);
            }
        }
    },
    
  
    /**
     * 遍历某班级某学生在 revokeLog 中的所有记录
     * @param {string} className 班级名
     * @param {string} studentName 学生名
     * @param {function} callback 回调 (item) => boolean|void
     *        不返回值或返回 true：保留该条（可在 callback 内修改 item）
     *        返回 false：删除该条
     */
    _forEachRevokeLogByStudent(className, studentName, callback) {
        const classRevoke = appData.revokeLog[className];
        if (!classRevoke) return;
        for (const dateStr of Object.keys(classRevoke)) {
            const dateData = classRevoke[dateStr];
            for (const subject of Object.keys(dateData)) {
                const arr = dateData[subject];
                if (!Array.isArray(arr)) continue;
                const toRemove = [];
                arr.forEach((item, index) => {
                    if (item.studentName === studentName) {
                        if (callback(item) === false) {
                            toRemove.push(index);
                        }
                    }
                });
                toRemove.sort((a, b) => b - a).forEach(i => arr.splice(i, 1));
            }
        }
    },
};