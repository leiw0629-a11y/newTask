/** @type {typeof window.appData} */
logicSettings.phrase = {
    get els() {
        return {
            phraseListContainer : document.getElementById('phraseListContainer'),
            btnShowAddPhrase : document.getElementById('btnShowAddPhrase'),
            newPhraseCode : document.getElementById('newPhraseCode'),
            newPhraseText : document.getElementById('newPhraseText'),
            btnCancelPhrase : document.getElementById('btnCancelPhrase'),
            btnSavePhraseOnly : document.getElementById('btnSavePhraseOnly'),
            btnSaveAndNextPhrase : document.getElementById('btnSaveAndNextPhrase'),
        };
    },
    
    // 初始化调用
    init() {
        this.renderPhrase();
        this.bindEvents();
    },
    
    bindEvents() {
        // 🚨 修正了这里的变量名，使用 phrase 相关的 DOM
        const { btnShowAddPhrase, btnCancelPhrase, btnSavePhraseOnly, btnSaveAndNextPhrase, newPhraseCode, newPhraseText } = this.els;
        
        // 显示添加面板
        btnShowAddPhrase.addEventListener('click', () => {
            // 清空之前的残留输入
            newPhraseCode.value = '';
            newPhraseText.value = '';
            logicSettings.toggleArea('addPhraseArea', true);
            newPhraseCode.focus();
        });

        // 取消添加
        btnCancelPhrase.addEventListener('click', () => {
            logicSettings.toggleArea('addPhraseArea', false);
        });

        // 保存并收起
        btnSavePhraseOnly.addEventListener('click', () => {
            this.savePhrase(false);
        });

        // 保存并继续
        btnSaveAndNextPhrase.addEventListener('click', () => {
            this.savePhrase(true);
        });
    },
    
    /**
     * 渲染快捷评语列表
     */
    renderPhrase() {
        const { phraseListContainer } = this.els;
        const phrases = appData.quickRemarks || [];

        // 清空列表
        phraseListContainer.innerHTML = '';

        // 处理空状态
        if (phrases.length === 0) {
            phraseListContainer.innerHTML = `<div style="color: #999; font-size: 13px; padding: 10px 0; width: 100%; text-align: center;">暂未设置快捷评语</div>`;
            return;
        }

        // 遍历渲染
        phrases.forEach((phrase, index) => {
            const row = document.createElement('div');
            row.className = 'isSet_shortcut_row';
            
            row.innerHTML = `
                <span class="isSet_short_code">${phrase.tag} <span class="isSet_tag_close" data-index="${index}">✖</span></span>
                <div class="isSet_input_wrapper">
                    <input type="text" class="isSet_input isSet_input_long phrase-edit-input" value="${phrase.text}" maxlength="30">
                    <div class="isSet_inline_save" title="保存修改">✔</div>
                </div>
            `;

            // 1. 绑定删除事件
            const closeBtn = row.querySelector('.isSet_tag_close');
            closeBtn.addEventListener('click', () => {
                this.deletePhrase(index);
            });

            // 获取输入框和小绿勾的包裹层
            const inputWrapper = row.querySelector('.isSet_input_wrapper');
            const editInput = row.querySelector('.phrase-edit-input');
            const saveBtn = row.querySelector('.isSet_inline_save');

            // 2. 绑定内联编辑触发事件 (内容改变时才显示绿勾)
            editInput.addEventListener('input', () => {
                const currentText = editInput.value.trim();
                if (currentText !== phrase.text) {
                    inputWrapper.classList.add('is-editing'); // 触发 CSS 动画，显示绿勾
                } else {
                    inputWrapper.classList.remove('is-editing'); // 内容没变，隐藏绿勾
                }
            });

            // 3. 绑定点击小绿勾保存事件
            saveBtn.addEventListener('click', () => {
                this.updatePhrase(index, editInput.value.trim());
            });

            // (可选 UX 提升) 在输入框内按回车键也能保存
            editInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (editInput.value.trim() !== phrase.text) {
                        this.updatePhrase(index, editInput.value.trim());
                    } else {
                        editInput.blur(); // 没修改直接回车就取消焦点
                    }
                }
            });

            phraseListContainer.appendChild(row);
        });
    },
    
    /**
     * 修改快捷评语 (点击小绿勾触发)
     */
    updatePhrase(index, newTag, newText) {
        if (!newTag || !newText) {
            alert("快捷词和评语内容都不能为空！");
            return;
        }
        
        appData.quickRemarks[index].tag = newTag;
        appData.quickRemarks[index].text = newText;
        appData.isDataDirty = true;
        
        this.renderPhrase(); 
        logicUtils.saveData();
        logicUtils.showToastHTML(`
            <div class="cm-toast-title">修改评语成功！</div>
        `);
    },
    
    /**
     * 删除快捷评语
     */
    deletePhrase(index) {
        // 删除前加个小确认，防止误触
        if (confirm("确定要删除这条快捷评语吗？")) {
            appData.quickRemarks.splice(index, 1);
            logicSettings.phrase.renderPhrase();
			logicUtils.saveData();
			logicUtils.showToastHTML(`
				<div class="cm-toast-title">删除评语成功！</div>
			`);
        }
    },
    
    /**
     * 新增保存评语
     * @param {boolean} isContinue - 是否保存并继续添加
     */
    savePhrase(isContinue) {
        const { newPhraseCode, newPhraseText } = this.els;
        const tag = newPhraseCode.value.trim();
        const text = newPhraseText.value.trim();

        // 表单校验
        if (!tag) {
            alert("请输入快捷词！");
            newPhraseCode.focus();
            return;
        }
        if (!text) {
            alert("请输入完整的评语内容！");
            newPhraseText.focus();
            return;
        }

        // 确保数组存在并推入新数据
        if (!appData.quickRemarks) {
            appData.quickRemarks = [];
        }
        appData.quickRemarks.push({ tag: tag, text: text });

        // 重新渲染列表
        this.renderPhrase();

        // 清空输入框状态
        newPhraseCode.value = '';
        newPhraseText.value = '';

        // 根据逻辑决定是否收起面板
        if (!isContinue) {
            logicSettings.toggleArea('addPhraseArea', false);
        } else {
            newPhraseCode.focus(); // 继续添加，焦点回到第一个输入框
        }

        logicUtils.saveData();
		logicUtils.showToastHTML(`
				<div class="cm-toast-title">新增评语成功！</div>
			`);
    }
};