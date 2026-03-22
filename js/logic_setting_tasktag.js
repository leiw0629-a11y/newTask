logicSettings.tasktag = {
	
	get els() {
        return {
			gradeTagList : document.getElementById('gradeTagList'),
			btnShowAddGrade : document.getElementById('btnShowAddGrade'),
			newGradeInput : document.getElementById('newGradeInput'),
			isRewriteCheckbox : document.getElementById('isRewriteCheckbox'),
			btnCancelGrade : document.getElementById('btnCancelGrade'),
			btnSaveGradeOnly : document.getElementById('btnSaveGradeOnly'),
			btnSaveAndNextGrade : document.getElementById('btnSaveAndNextGrade'),
			gradeColorPicker: document.getElementById('gradeColorPicker'),
			isShowOverviewCheckbox : document.getElementById('isShowOverviewCheckbox')
        };
    },
	
	/**
		挂载事件函数
	*/
    bindEvents() {
		const { btnCancelGrade, btnSaveGradeOnly, btnSaveAndNextGrade ,btnShowAddGrade, gradeColorPicker} = this.els;
		
		// 显示添加标签区域（点击时清空表单，避免残留修改时的内容）
		btnShowAddGrade.addEventListener('click', () => {
			this.currentEditIndex = null;
			const { newGradeInput, isRewriteCheckbox, isShowOverviewCheckbox, gradeColorPicker, btnSaveAndNextGrade } = this.els;
			if (newGradeInput) newGradeInput.value = '';
			if (isRewriteCheckbox) isRewriteCheckbox.checked = false;
			if (isShowOverviewCheckbox) isShowOverviewCheckbox.checked = false;
			if (gradeColorPicker) {
				Array.from(gradeColorPicker.children).forEach(dot => dot.classList.remove('active'));
			}
			if (btnSaveAndNextGrade) btnSaveAndNextGrade.style.display = 'inline-block';
			logicSettings.toggleArea('addGradeArea', true);
		});

		// 取消添加标签
		btnCancelGrade.addEventListener('click', () => {
			logicSettings.toggleArea('addGradeArea', false);
		});

		// 保存并收起
		btnSaveGradeOnly.addEventListener('click', () => {
			this.saveTaskTag(false);
		});

		// 保存并继续
		btnSaveAndNextGrade.addEventListener('click', () => {
			this.saveTaskTag(true);
		});
		
		if (gradeColorPicker) {
			gradeColorPicker.addEventListener('click', (e) => {
				const targetDot = e.target.closest('.isSet_color_dot');
				if (!targetDot) return; // 如果点到了空白缝隙，直接退出

				Array.from(gradeColorPicker.children).forEach(dot => {
					dot.classList.remove('active');
				});

				targetDot.classList.add('active');
			});
		}
    },
	
	/**
		渲染评价标签
	*/
	renderTaskTag() {
		const { gradeTagList } = this.els;
		const tagsData = appData.homeworkTags || [];
		// 清空现有列表
		gradeTagList.innerHTML = '';
		// 渲染标签颜色
		
		// 处理空状态
		if (tagsData.length === 0) {
			gradeTagList.innerHTML = `<div style="color: #999; font-size: 13px; padding: 10px 0; width: 100%; text-align: center;">暂未设置作业标签</div>`;
			return; // 结束执行
		}

		// 遍历数据并渲染
		tagsData.forEach((tag, index) => {
			const tagEl = document.createElement('div');
			// tag.color 存储类似 'tag-green', 'tag-blue' 的类名
			tagEl.className = `isSet_tag ${tag.color}`; 
			
			// 如果需要重写，加个小角标或图标提示
			const redoIcon = tag.requireRedo ? ' <span style="font-size: 10px;" title="需重写">🔄</span>' : '';

			tagEl.innerHTML = `
				${tag.name}${redoIcon} 
				<span class="isSet_tag_close" data-index="${index}">✖</span>
			`;
			
			tagEl.addEventListener('click', (e) => {
				if (e.target.classList.contains('isSet_tag_close')) return;
				logicSettings.toggleArea('addGradeArea', true);
				this.currentEditIndex = index;
				const { newGradeInput, isRewriteCheckbox, gradeColorPicker, btnSaveAndNextGrade, isShowOverviewCheckbox } = this.els;
				newGradeInput.value = tag.name;
				isRewriteCheckbox.checked = !!tag.requireRedo;
				if (isShowOverviewCheckbox) isShowOverviewCheckbox.checked = !!tag.isShow;
				Array.from(gradeColorPicker.children).forEach(dot => {
					dot.classList.remove('active');
					if (dot.dataset.color === tag.color) {
						dot.classList.add('active');
					}
				});
				if (btnSaveAndNextGrade) btnSaveAndNextGrade.style.display = 'none';
			});


			// 绑定删除事件
			const closeBtn = tagEl.querySelector('.isSet_tag_close');
			closeBtn.addEventListener('click', (e) => {
				e.stopPropagation(); // 阻止冒泡触发父级的点击事件
				this.deleteTaskTag(index);
			});

			gradeTagList.appendChild(tagEl);
		});
		
	},
	
	deleteTaskTag(index) {
		const tags = window.appData.homeworkTags || [];
		const { newGradeInput, isRewriteCheckbox, btnSaveAndNextGrade, gradeColorPicker } = logicSettings.tasktag.els;
		
		// 1. 获取要删除的标签名称
		const tagName = tags[index] ? tags[index].name : '';

		// 2. 安全确认
		if (confirm(`确定要删除“${tagName}”这个标签吗？`)) {
			
			 // 2.5 同步清空 submissions 中引用该标签的记录
			 this.clearSubmissionsTagRefs(tagName);
			 // 3. 从数组中删除
			 tags.splice(index, 1);
			// 5. 刷新 UI 和 保存
			logicSettings.tasktag.renderTaskTag();
			logicUtils.saveData();
			logicUtils.showToastHTML(`<div class="cm-toast-title">标签“${tagName}”已删除</div>`);
		}
	},

	/**
	 * 删除标签时，清空 submissions 中所有引用该标签的 record.tag
	 * @param {string} tagName - 要清空的标签名
	 */
	clearSubmissionsTagRefs(tagName) {
		if (!tagName) return;
		this.forEachSubmissionRecord(record => {
			if (record.tag === tagName) {
				record.tag = '';
				record.remark = '';
				record.isGraded = false;   // 标签是评价核心，没了就算未批改
				record.remarkTime = '';   // 批改时间也应清空
			}
		});
	},
	
	/**
	 * 保存修改评价标签
	 * @param {boolean} isContinue - 是否保存并继续添加
	 */
	saveTaskTag(isContinue) {
		const { newGradeInput, isRewriteCheckbox, gradeColorPicker ,btnSaveAndNextGrade, isShowOverviewCheckbox } = this.els;

		// 1. 获取并校验标签名称
		const tagName = newGradeInput.value.trim();
		if (!tagName) {
			alert("请输入标签名称！"); // 如果你有自定义的 Toast 提示，替换掉 alert
			newGradeInput.focus();
			return;
		}

		if (tagName.length > 4) {
			alert("标签名称不能超过4个字！");
			newGradeInput.focus();
			return;
		}
		
		const existingTags = appData.homeworkTags || [];
		const isDuplicate = existingTags.some((tag, index) => {
			return tag.name === tagName && index !== this.currentEditIndex;
		});
		
		if (isDuplicate) {
			alert("该标签名称已存在，请换一个名称！");
			newGradeInput.focus();
			return; 
		}

		// 2. 获取并校验选中的颜色
		const activeColorDot = gradeColorPicker.querySelector('.active');
		if (!activeColorDot) {
			alert("请选择一个标签颜色！");
			return;
		}
		const tagColor = activeColorDot.dataset.color; // 例如 'tag-green'
		// 3. 判断是否需要重写 (requireRedo)
		const requireRedo = isRewriteCheckbox.checked;
		// 判断是否在总览中展示 (isShow)
		const isShow = isShowOverviewCheckbox ? isShowOverviewCheckbox.checked : false;

		// isShow 槽位校验：总览最多 5 个槽位，普通 isShow=1 槽位，需重做+isShow=2 槽位
		if (isShow) {
			const getTagSlots = (tag) => {
				if (!tag.isShow) return 0;
				return tag.requireRedo ? 2 : 1;
			};
			let usedSlots = 0;
			existingTags.forEach((tag, idx) => {
				if (idx === this.currentEditIndex) return;  // 编辑时排除当前项
				usedSlots += getTagSlots(tag);
			});
			const newTagSlots = requireRedo ? 2 : 1;
			if (usedSlots + newTagSlots > 5) {
				alert("总览展示名额已满！需重做的标签会额外占用一个名额，请取消勾选部分标签的「在总览中展示」。");
				return;
			}
		}

		// 4. 组装最新数据
		const newTagData = {
			name: tagName,
			color: tagColor,
			requireRedo: requireRedo,
        	isShow: isShow 
		};

		// 🌟 核心判断：如果有 currentEditIndex，说明是修改；否则是新增
				// 🌟 核心判断：如果有 currentEditIndex，说明是修改；否则是新增
		if (this.currentEditIndex !== undefined && this.currentEditIndex !== null) {
			const oldTag = appData.homeworkTags[this.currentEditIndex];
			if (oldTag && oldTag.name !== tagName) {
				this.updateSubmissionsTagRefs(oldTag.name, tagName);
			}
			// 更新 homeworkTags：名称、颜色、requireRedo 都会写入
			appData.homeworkTags[this.currentEditIndex] = newTagData;
		} else {
			// 新增逻辑
			if (!appData.homeworkTags) appData.homeworkTags = [];
			appData.homeworkTags.push(newTagData);
		}

		// 5. 重新渲染上方的标签列表
		this.renderTaskTag();

		// 6. 重置表单和状态
		newGradeInput.value = ''; 
		isRewriteCheckbox.checked = false; 
		if (isShowOverviewCheckbox) isShowOverviewCheckbox.checked = false;  // 新增
		Array.from(gradeColorPicker.children).forEach(child => {
			child.classList.remove('active');
		});

		// 🌟 重置编辑状态，并把刚才隐藏的“保存并继续”按钮放出来
		this.currentEditIndex = null;
		
		if (btnSaveAndNextGrade) btnSaveAndNextGrade.style.display = 'inline-block';

		// 7. 根据参数决定是否收起面板
		if (!isContinue) {
			logicSettings.toggleArea('addGradeArea', false);
		} else {
			// 如果是继续，让输入框重新获得焦点，体验更好
			newGradeInput.focus(); 
		}
		logicUtils.showToastHTML(`
			<div class="cm-toast-title">${this.currentEditIndex != null ? '修改' : '新建'}作业标签成功！</div>
		`);
		logicUtils.saveData();
	},

	/**
	 * 当修改标签名称时，同步更新 submissions 中所有引用该标签的记录
	 * @param {string} oldName - 修改前的标签名
	 * @param {string} newName - 修改后的标签名
	 */
	updateSubmissionsTagRefs(oldName, newName) {
		if (!oldName || oldName === newName) return;
		this.forEachSubmissionRecord(record => {
			if (record.tag === oldName) {
				record.tag = newName;
			}
		});
	},

	/**
	 * 遍历 submissions 中的每一条作业记录，执行 fn(record)
	 * @param {function} fn - (record) => void
	 */
		forEachSubmissionRecord(fn) {
			const subs = appData.submissions || {};
			for (const className of Object.keys(subs)) {
				for (const monthStr of Object.keys(subs[className] || {})) {
					const monthData = subs[className][monthStr];
					for (const dateStr of Object.keys(monthData || {})) {
						const dayData = monthData[dateStr];
						for (const studentName of Object.keys(dayData || {})) {
							(dayData[studentName] || []).forEach(fn);
						}
					}
				}
			}
		},
	
};