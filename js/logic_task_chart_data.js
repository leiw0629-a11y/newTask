window.logicTaskChartData = {
    /** 获取趋势图数据：班级、学生、开始、结束日期 → { lineCategories, lineClassData, lineTargetData } */
	getTrendChartData(className, studentName, startDate, endDate) {
        const effective = this.getEffectiveDateRange(className, startDate, endDate);
        if (!effective) return { lineCategories: [], lineClassData: [], lineTargetData: [], type: 'student' };
        let cur = new Date(effective.startDate);
        const end = new Date(effective.endDate);
		const categories = [];
		const classData = [];
		const targetData = [];
		const classAssignments = appData.assignments[className] || {};
		const classSubmissions = appData.submissions[className] || {};
		const students = (appData.students || []).filter(s => s.className === className);
		const pad = (n) => String(n).padStart(2, '0');
		const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
		const taskMatchesSubmission = (task, sub) =>
			task.content ? (task.subject === sub.subject && task.content === sub.content) : (task.subject === sub.subject);

		while (cur <= end) {
			const dateStr = toDateStr(cur);
			const monthStr = dateStr.substring(0, 7);
			const dayAssign = classAssignments[monthStr]?.[dateStr];
			if (!dayAssign || dayAssign.dayType === 0) {
				cur.setDate(cur.getDate() + 1);
				continue;
			}
			const tasks = (dayAssign.tasks || []).filter(t => t.isBatch === true);
			if (!tasks.length) {
				cur.setDate(cur.getDate() + 1);
				continue;
			}
			const totalTasks = tasks.length;
			const dateSubs = classSubmissions[monthStr]?.[dateStr] || {};
			let classSum = 0;
			for (const s of students) {
				const subs = dateSubs[s.studentName] || [];
				let matched = 0;
				for (const task of tasks) {
					if (subs.some(sub => taskMatchesSubmission(task, sub))) matched++;
				}
				classSum += matched;
			}
			const classRate = students.length ? Math.round((classSum / (totalTasks * students.length)) * 100) : 0;
			const stuSubs = dateSubs[studentName] || [];
			let stuMatched = 0;
			for (const task of tasks) {
				if (stuSubs.some(sub => taskMatchesSubmission(task, sub))) stuMatched++;
			}
			const targetRate = Math.round((stuMatched / totalTasks) * 100);

			categories.push(`${pad(cur.getMonth() + 1)}-${pad(cur.getDate())}`);
			classData.push(classRate);
			targetData.push(targetRate);
			cur.setDate(cur.getDate() + 1);
		}
		return { lineCategories: categories, lineClassData: classData, lineTargetData: targetData, type: 'student' };
	},

    /** 获取热力图数据：班级、学生、开始、结束日期 → [[dateStr, val, tag], ...] */
	getHeatmapData(className, studentName, startDate, endDate) {
        const effective = this.getEffectiveDateRange(className, startDate, endDate);
        if (!effective) return [];
        let cur = new Date(effective.startDate);
        const end = new Date(effective.endDate);
		const dataMap = [];
		const classAssignments = appData.assignments[className] || {};
		const classSubmissions = appData.submissions[className] || {};
		const pad = (n) => String(n).padStart(2, '0');
		const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
		const taskMatchesSubmission = (task, sub) =>
			task.content ? (task.subject === sub.subject && task.content === sub.content) : (task.subject === sub.subject);

		while (cur <= end) {
			const dateStr = toDateStr(cur);
			const monthStr = dateStr.substring(0, 7);
			const dayAssign = classAssignments[monthStr]?.[dateStr];

			let val = 0;
			let tag = '';

			if (!dayAssign) {
				tag = '未设置';
				val = -1;
			} else if (dayAssign.dayType === 0) {
				tag = '休';
				val = 0;
			} else {
				const tasks = (dayAssign.tasks || []).filter(t => t.isBatch === true);
				const subs = classSubmissions[monthStr]?.[dateStr]?.[studentName] || [];
				let matched = 0;
				for (const task of tasks) {
					if (subs.some(sub => taskMatchesSubmission(task, sub))) matched++;
				}
				val = tasks.length - matched;
			}
			dataMap.push([dateStr, val, tag]);
			cur.setDate(cur.getDate() + 1);
		}
		return dataMap;
	},

    /** 获取班级作业记录的日期边界（含休息日），无记录时返回 null */
    getClassAssignmentDateBounds(className) {
        const classAssignments = appData.assignments[className] || {};
        let firstDateStr = null;
        let lastDateStr = null;
        for (const monthStr of Object.keys(classAssignments)) {
            const monthData = classAssignments[monthStr] || {};
            for (const dateStr of Object.keys(monthData)) {
                if (!firstDateStr || dateStr < firstDateStr) firstDateStr = dateStr;
                if (!lastDateStr || dateStr > lastDateStr) lastDateStr = dateStr;
            }
        }
        if (!firstDateStr || !lastDateStr) return null;
        return { firstDateStr, lastDateStr };
    },

    /** 根据请求范围与班级实际数据，计算有效起止日期 */
    getEffectiveDateRange(className, requestedStart, requestedEnd) {
        const bounds = this.getClassAssignmentDateBounds(className);
        if (!bounds) return null;
        const pad = (n) => String(n).padStart(2, '0');
        const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        
        const { firstDateStr, lastDateStr } = bounds;
        const reqStartStr = toDateStr(new Date(requestedStart));
        const reqEndStr = toDateStr(new Date(requestedEnd));
        
        let effectiveStartStr = firstDateStr;
        let effectiveEndStr = reqEndStr;  // 始终使用请求的结束日期
        
        if (firstDateStr > reqEndStr || lastDateStr < reqStartStr) return null;
        if (firstDateStr < reqStartStr) effectiveStartStr = reqStartStr;
        if (lastDateStr > reqEndStr) effectiveEndStr = reqEndStr;
        
        return {
            startDate: new Date(effectiveStartStr),
            endDate: new Date(effectiveEndStr)
        };
    }
}