window.logicClassManageNewCls = {
    
    /**
     * 创建新班级核心逻辑
     */
    createNewClass() {
        const { clsmagNewClassName, clsmagNewStudentNames } = logicClassManage.els;

        if (!clsmagNewClassName || !clsmagNewStudentNames) {
            console.error("clsmagNewClassName 或 clsmagNewStudentNames 未加载");
            return;
        }
        // 1. 校验班级名称
        const className = clsmagNewClassName.value.trim();
        if (!className) {
            alert("请输入班级名称！");
            return;
        }
        
        // 【新增】：班级名称字数拦截 (双重保险)
        if (className.length > 7) {
            alert("班级名称不能超过7个字！");
            return;
        }

        // 校验：班级名称全局不能重复
        const isClassExist = appData.classes.some(c => c.className === className);
        if (isClassExist) {
            alert("该班级已存在，请勿重复创建！");
            return;
        }

        // 2. 获取并处理学生名单
        const studentsRaw = clsmagNewStudentNames.value;
        if (!studentsRaw.trim()) {
            alert("请输入学生姓名！");
            return;
        }

        // 按行分割文本域内容
        const rawLines = studentsRaw.split('\n');
        
        const uniqueStudentNames = new Set();
        const finalStudentsToAdd = [];

        // 3. 核心：脏数据清理、去重 与 严格字数拦截
        for (let i = 0; i < rawLines.length; i++) {
            // 清理所有看不见的空白字符
            let cleanName = rawLines[i].replace(/\s+/g, '');
            
            if (cleanName) {
                // 【新增】：一票否决制！只要有一个名字超过4个字，全部打回！
                if (cleanName.length > 4) {
                    alert(`录入失败！\n检测到第 ${i + 1} 行学生“${cleanName}”的名字超过4个字。\n请确保一行一个名字，修正后重新提交！`);
                    return; // 核心：直接 return，不保存任何数据
                }

                // 校验：同班级内学生不重复
                if (uniqueStudentNames.has(cleanName)) {
                    console.warn(`检测到重复学生姓名，已自动过滤：${cleanName}`);
                } else {
                    uniqueStudentNames.add(cleanName);
                    finalStudentsToAdd.push({
                        className: className,
                        studentName: cleanName
                    });
                }
            }
        }

        if (finalStudentsToAdd.length === 0) {
            alert("没有识别到有效的学生姓名，请检查输入格式！");
            return;
        }

        // 4. 写入全局数据中心
        if (!Array.isArray(appData.classes)) appData.classes = [];
        if (!Array.isArray(appData.students)) appData.students = [];
        
        appData.classes.push({ className: className });
        appData.students.push(...finalStudentsToAdd);
        
        logicUtils.saveData();

        console.log(`✅ 成功创建班级：${className}，共录入 ${finalStudentsToAdd.length} 名学生。`);

        // 5. 成功后清空输入状态
        clsmagNewClassName.value = "";
        clsmagNewStudentNames.value = "";

        // 6. 渲染班级列表
        logicClassManageClsList.renderClassList();
        // 加载下拉框
        logicUtils.initMacaronSelect();
    }
};