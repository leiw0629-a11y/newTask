window.logicSettings = {
	
    init() {
        if (appData.container && window.AppTemplates && window.AppTemplates.settings) {
            appData.container.innerHTML = window.AppTemplates.settings;
			this.renderAllPage();// 渲染页面
			this.bindEvents();// 绑定函数
			this.initInlineEdit(); // 绑定评语输入框绿色小勾事件
        } else {
            console.error("❌ 渲染失败：未找到容器或模板！");
        }
    },
	
	renderAllPage() {
		logicSettings.base.renderConfig();
		logicSettings.subject.renderSubjects();
		logicSettings.tasktag.renderTaskTag();
		logicSettings.phrase.renderPhrase();
	},
	
    bindEvents() {
		logicSettings.base.bindEvents();
		logicSettings.subject.bindEvents();
		logicSettings.tasktag.bindEvents();
		logicSettings.phrase.bindEvents();
    },
    
	/**
		小绿勾自动控制逻辑
	*/
    initInlineEdit() {
		
        // 1. 监听整个容器内的“打字”事件：显示绿勾
        appData.container.addEventListener('input', (e) => {
            if (e.target.classList.contains('isSet_input_long')) {
                const wrapper = e.target.closest('.isSet_input_wrapper');
                if (wrapper) wrapper.classList.add('is-editing');
            }
        });

        // 2. 监听整个容器内的“点击”事件：点击绿勾保存并隐藏
        appData.container.addEventListener('click', (e) => {
            if (e.target.classList.contains('isSet_inline_save')) {
                const wrapper = e.target.closest('.isSet_input_wrapper');
                const input = wrapper.querySelector('.isSet_input_long');
                
                wrapper.classList.remove('is-editing'); // 隐藏绿勾
                console.log('保存成功！新评语是:', input.value); // 这里写你的后端请求
                
                // 成功特效：闪烁绿光
                input.style.borderColor = '#20C997';
                setTimeout(() => input.style.borderColor = '', 300);
            }
        });
    },
	
	/**
		展开顶层输入框
	*/
	toggleArea(areaId, isShow) {
        const area = document.getElementById(areaId);
        if (area) area.style.display = isShow ? 'flex' : 'none';
    }
	
	
	
};