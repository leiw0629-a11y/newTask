logicSettings.subject = {
	
	get els() {
        return {
			subjectTagList : document.getElementById('subjectTagList'),
			btnShowAddSubject : document.getElementById('btnShowAddSubject'),
			newSubjectsTextarea : document.getElementById('newSubjectsTextarea'),
			btnSaveSubjects : document.getElementById('btnSaveSubjects'),
			btnCancelSubject : document.getElementById('btnCancelSubject')
        };
    },
	
	/**
		挂载事件函数
	*/
    bindEvents() {
		const { btnShowAddSubject, btnCancelSubject, btnSaveSubjects ,newSubjectsTextarea } = this.els;
		if (btnShowAddSubject) {
			btnShowAddSubject.addEventListener('click', () => {
				logicSettings.toggleArea('addSubjectArea', true);
			});
		}
		if (btnCancelSubject) {
			btnCancelSubject.addEventListener('click', () => {
				if (newSubjectsTextarea) newSubjectsTextarea.value = '';
				logicSettings.toggleArea('addSubjectArea', false);
			});
		}
		if (btnSaveSubjects) {
			btnSaveSubjects.addEventListener('click', () => {
				this.saveSubjects();
			});
		}
    },
	
	/**
		填充科目
	*/
	renderSubjects() {
        const { subjectTagList } = this.els;
		if (!subjectTagList) return;

		subjectTagList.innerHTML = '';
		
		if (appData.subject.length === 0) {
			subjectTagList.innerHTML = '<div style="color: #999; font-size: 13px; padding: 10px 0; width: 100%; text-align: center;">暂未设置作业标签</div>';
			return;
		}

		appData.subject.forEach(subject => {
			const tagDiv = document.createElement('div');
			tagDiv.className = 'isSet_tag tag-orange';
			
			const editSpan = document.createElement('span');
			editSpan.className = 'isSet_tag_edit';
			editSpan.textContent = subject;
			editSpan.contentEditable = true;
			
			editSpan.addEventListener('blur', function() {
				this.parentElement.classList.remove('is-editing');
				const newValue = this.textContent.trim();
				if (newValue && newValue !== subject) {
					logicSettings.subject.updateSubject(subject, newValue);
				}
			});
			
			editSpan.addEventListener('keydown', function(e) {
				if (e.key === 'Enter') {
					e.preventDefault();
					this.blur();
				}
			});
			
			const closeSpan = document.createElement('span');
			closeSpan.className = 'isSet_tag_close';
			closeSpan.textContent = '✖';
			// 绑定删除函数到删除按钮
			closeSpan.addEventListener('click', () => {
				logicSettings.subject.deleteSubject(subject);
			});
			
			tagDiv.appendChild(editSpan);
			tagDiv.appendChild(closeSpan);
			subjectTagList.appendChild(tagDiv);
		});
    },

	updateSubject(oldName, newName) {
		const subjects = appData.subject || [];
		const trimmedNewName = newName.trim();
	
		// 1. 判空拦截（需加 return，否则会继续执行）
		if (!trimmedNewName) {
			alert("科目名称不能为空！");
			return;
		}
	
		// 2. 查重拦截 (如果改名后跟别的科目撞名了，阻止它)
		if (trimmedNewName !== oldName && subjects.includes(trimmedNewName)) {
			alert(`科目"${trimmedNewName}"已存在`);
			return false; 
		}
	
		// 3. 同步更新 assignments、submissions、revokeLog
		this._updateSubjectInAssignments(oldName, trimmedNewName);
		this._updateSubjectInSubmissions(oldName, trimmedNewName);
		this._updateSubjectInRevokeLog(oldName, trimmedNewName);
		
	
		// 4. 更新科目列表
		const index = subjects.indexOf(oldName);
		if (index !== -1) {
			subjects[index] = trimmedNewName;
			logicUtils.saveData();
			logicUtils.showToastHTML(`<div class="cm-toast-title">科目"${trimmedNewName}"更新成功</div>`);
			logicSettings.subject.renderSubjects();
		}
	},
	
	/** 更新 assignments 中的科目名 */
	_updateSubjectInAssignments(oldName, newName) {
		const assignments = appData.assignments || {};
		for (const className of Object.keys(assignments)) {
			const monthData = assignments[className] || {};
			for (const yearMonth of Object.keys(monthData)) {
				const dateData = monthData[yearMonth] || {};
				for (const dateStr of Object.keys(dateData)) {
					const dayData = dateData[dateStr];
					if (dayData && Array.isArray(dayData.tasks)) {
						dayData.tasks.forEach(t => {
							if (t.subject === oldName) t.subject = newName;
						});
					}
				}
			}
		}
	},
	
	/** 更新 submissions 中的科目名 */
	_updateSubjectInSubmissions(oldName, newName) {
		const submissions = appData.submissions || {};
		for (const className of Object.keys(submissions)) {
			const monthData = submissions[className] || {};
			for (const yearMonth of Object.keys(monthData)) {
				const dateData = monthData[yearMonth] || {};
				for (const dateStr of Object.keys(dateData)) {
					const studentData = dateData[dateStr] || {};
					for (const studentName of Object.keys(studentData)) {
						const list = studentData[studentName];
						if (Array.isArray(list)) {
							list.forEach(item => {
								if (item.subject === oldName) item.subject = newName;
							});
						}
					}
				}
			}
		}
	},
	
	/** 更新 revokeLog 中的科目名（key 和 数组项里的 subject 都要改） */
	_updateSubjectInRevokeLog(oldName, newName) {
		const revokeLog = appData.revokeLog || {};
		for (const dateStr of Object.keys(revokeLog)) {
			const dayData = revokeLog[dateStr];
			if (dayData && dayData[oldName]) {
				// 取出原数组，更新每项的 subject
				const logs = dayData[oldName];
				logs.forEach(log => { if (log.subject === oldName) log.subject = newName; });
				// 用新 key 存，再删掉旧 key
				dayData[newName] = logs;
				delete dayData[oldName];
			}
		}
	},

	deleteSubject(subjectName) {
		const subjects = appData.subject || [];
		
		// 1. 找到对应的索引
		const index = subjects.indexOf(subjectName);
		
		// 2. 执行删除
		if (index !== -1) {
			// 加个安全确认，毕竟删科目是大事
			if (confirm(`确定要删除科目"${subjectName}"吗？`)) {
				subjects.splice(index, 1);
				logicUtils.saveData();
				logicUtils.showToastHTML(`<div class="cm-toast-title">${subjectName}删除成功</div>`);
				logicSettings.subject.renderSubjects();
			}
		}
	},
	
	saveSubjects () {
		const { newSubjectsTextarea } = this.els;
		if (!newSubjectsTextarea) return;
		
		const text = newSubjectsTextarea.value.trim();
		if (!text) {
			alert('请输入科目名称');
			return;
		}
		// 去空格
		const subjects = text.split('\n')
			.map(line => line.trim())
			.filter(line => line.length > 0);
		
		if (subjects.length > 5) {
			alert("科目名称不能超过5个字！");
			return; 
		}
		
		if (subjects.length === 0) {
			alert('请输入有效的科目名称');
			return;
		}
		
		// 避免重复添加
		const newSubjects = subjects.filter(subject => !appData.subject.includes(subject));
		
		if (newSubjects.length === 0) {
			alert('科目已存在,无法重复添加');
			return;
		}
		
		appData.subject.push(...newSubjects);
		this.renderSubjects();
		newSubjectsTextarea.value = '';
		logicSettings.toggleArea('addSubjectArea', false);
		
		logicUtils.saveData();
		
		logicUtils.showToastHTML(`<div class="cm-toast-title">成功添加${newSubjects.length}个科目</div>`);
	}
};