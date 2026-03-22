window.logicClassManage = {
    get els() {
        return {
            clsmagNewClassName: document.getElementById("clsmagNewClassName"),
            clsmagNewStudentNames: document.getElementById("clsmagNewStudentNames"),
            clsmagClassListContainer: document.getElementById("clsmagClassListContainer"),
            clsmagAddStudentBtn: document.getElementById('clsmagAddStudentBtn'),
            clsmagAddClassBtn: document.getElementById('clsmagAddClassBtn'),
            studentContainer : document.getElementById("clsmagStudentContainer"),
            clsTitle : document.getElementById('clsTitle'),
            clsTotal : document.getElementById('clsTotal')
        };
    },

    init() {
        if (appData.container && window.AppTemplates && window.AppTemplates.classManage) {
            appData.container.innerHTML = window.AppTemplates.classManage;
            this.bindEvents();
            logicClassManageClsList.renderClassList();
            console.log("✅ 班级管理渲染成功！");
        } else {
            console.error("❌ 班级管理渲染失败：未找到容器或模板！");
        }
        
    },
    
    bindEvents() {
        const { clsmagAddClassBtn, clsmagAddStudentBtn } = this.els;

        // 1. 绑定创建班级事件 (纯JS绑定，拒绝行内 onclick)
        if (clsmagAddClassBtn) {
            clsmagAddClassBtn.addEventListener("click", () => {
                logicClassManageNewCls.createNewClass();
            });
        }

        // 2. 绑定新增学生事件 (胶囊容器新增)
        if (clsmagAddStudentBtn) {
            clsmagAddStudentBtn.addEventListener("click", () => {
                const studentContainer = document.getElementById("clsmagStudentContainer");
                logicClassManageStuList.addNewStudentChip(studentContainer);
            });
        }
    },

    renderEmptyState(key) {
        if (!window.EmptyStates) {
            console.error("EmptyStates 未加载");
            return;
        }
        const cfg = EmptyStates.configs[key] || EmptyStates.configs._default;
        if (this.els.clsmagClassListContainer) {
            this.els.clsmagClassListContainer.innerHTML = EmptyStates.renderSidebar(cfg.sidebarMsg || cfg.title);
        }
        if (this.els.clsTitle) this.els.clsTitle.textContent = cfg.title;
        if (this.els.clsTotal) this.els.clsTotal.textContent = '0人';
        if (this.els.studentContainer) {
            this.els.studentContainer.innerHTML = EmptyStates.renderCard(cfg);
        }
    }
};