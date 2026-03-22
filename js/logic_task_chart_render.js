logicTaskChartRender = {
    
    // ==========================================
    // 核心渲染逻辑 (完美复刻你的老代码)
    // ==========================================
    /**
     * 你遇到的现象（初次渲染格子高度超过35px，后续切换才正常）通常是 ECharts 图表
     * 第一次初始化时无法正确获取容器尺寸，或是 ECharts 容器的高度和宽度在初始化前未正确设置，
     * 导致初次 setOption 时没正确按 cellSize 尺寸绘制。后续再切换时，resize 机制让绘制尺寸和你的设定相符。
     * 
     * —— 本质原因：echarts.init(dom) 需要「容器已经有正确的大小」！
     * 如果这时 dom 的高度还是 0、auto、未设，ECharts 渲染first frame时只能靠默认推断高度。
     * 推荐先设置 dom.style.height，然后再做 echarts.init() 或 resize()。
     * 
     * 所以保险办法是（尤其你容器高度是代码算出来的）：必须在 setOption 以及 echarts.init 之前/期间设置好 dom.height！
     */

    renderHeatmap(targetName, startDate, endDate, dataMap) {
        const cellHeight = 40;  // 你想要的每格高度
        const cellWidth = 90;
        const dom = document.getElementById('chart_heatmap_container');
        if (!dom) return;

        // 1. 获取起始日期是星期几 (1-7，周一是1，周日是7)
        const startDay = startDate.getDay() || 7;

        // 2. 算出实际相隔的天数
        const actualDays = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

        // 3. 补全第一周前面空缺的天数，算出视觉总长度
        const visualTotalDays = actualDays + (startDay - 1);

        // 4. 跨行数（周数）
        const totalWeeks = Math.ceil(visualTotalDays / 7);

        // 5. 计算所需总高度
        const requiredHeight = 80 + (totalWeeks * cellHeight);

        // 6. 一定要提前设置容器高度（尤其在第一次进来时）
        dom.style.height = requiredHeight + 'px';

        // --- 初始化 ECharts ---
        let chart;
        // 判断state里的实例是否存在，是否已经dispose过（避免多实例/重叠）
        if (!this.state.heatmapChart) {
            //【修复点】：在init前确保高度已设置
            chart = echarts.init(dom);
            this.state.heatmapChart = chart;
        } else {
            chart = this.state.heatmapChart;
            chart.resize(); // 每次都resize，保证尺寸精确
        }

        // 格式化标题时间
        const formatTime = (date) => {
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            return `${m}月${d}日`;
        };
        const startStr = formatTime(startDate);
        const endStr = formatTime(endDate);
        const reportTitle = `${targetName} ${startStr}~${endStr} 作业记录`;
        const startStrFormat = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`;
        const endStrFormat = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;

        // --- 配置项 ---
        const option = {
            title: {
                text: reportTitle,
                left: 'center',
                top: 0,
                textStyle: { fontSize: 16, fontWeight: 'bold', color: '#333' }
            },
            tooltip: {
                position: 'top',
                formatter: function (p) {
                    const date = p.data[0];
                    const val = p.data[1];
                    const tag = p.data[2];
                    if (tag === '休') return `${date} 休息`;
                    if (tag === '未设置') return `${date} 未设置`;
                    return val > 0 ? `${date} 缺交 ${val} 人次` : `${date} 全勤`;
                }
            },
            visualMap: {
                type: 'piecewise',
                orient: 'horizontal',
                left: 'center',
                top: 25,
                dimension: 1,
                pieces: [
                    { value: -1, color: '#E8E8E8', label: '未设置' },
                    { value: 0, color: '#F5F7FA', label: '全勤' },
                    { min: 1, max: 2, color: '#FFEBEE', label: '缺1-2' },
                    { min: 3, max: 5, color: '#EF9A9A', label: '缺3-5' },
                    { min: 6, max: 999, color: '#D32F2F', label: '严重' }
                ],
                itemWidth: 10,
                itemHeight: 10,
                textStyle: { color: '#666', fontSize: 12 }
            },
            calendar: {
                orient: 'vertical',
                range: [startStrFormat, endStrFormat],
                top: 60,
                bottom: 20,
                left: 'center',
                cellSize: [cellWidth, cellHeight],
                yearLabel: { show: false },
                dayLabel: {
                    firstDay: 1,
                    nameMap: 'cn',
                    position: 'start',
                    color: '#999',
                    margin: 2
                },
                monthLabel: {
                    position: 'start',
                    color: '#333',
                    nameMap: 'cn',
                    margin: 8
                },
                itemStyle: {
                    borderWidth: 2,
                    borderColor: '#ffffff'
                },
                splitLine: { show: false }
            },
            series: [{
                type: 'heatmap',
                coordinateSystem: 'calendar',
                data: dataMap,
                label: {
                    show: true,
                    position: 'inside',
                    verticalAlign: 'middle',
                    formatter: function (p) {
                        const val = p.data[1];
                        const tag = p.data[2];
                        if (tag === '休') return '{rest|休息}';
                        if (tag === '未设置') return '{unset|未设置}';
                        if (val === 0) return '{perfect|全勤}';
                        if (val >= 6) return `{severe|缺交 ${val}}`;
                        return `{warn|缺交 ${val}}`;
                    },
                    rich: {
                        rest: { color: '#B0BEC5', fontSize: 12 },
                        unset: { color: '#9E9E9E', fontSize: 12 },
                        perfect: { color: '#9E9E9E', fontSize: 12 },
                        warn: { color: '#B71C1C', fontSize: 12, fontWeight: 'bold' },
                        severe: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
                        date: { fontSize: 10, color: '#757575' },
                        dateSevere: { fontSize: 10, color: 'rgba(255,255,255,0.9)' }
                    }
                },
                emphasis: {
                    itemStyle: {
                        color: 'inherit',
                        borderColor: '#FFC107',
                        shadowColor: 'rgba(255, 193, 7, 0.5)'
                    }
                }
            }]
        };

        // 【关键】：每次 setOption 前都要 resize 一次，避免内容撑高容器
        chart.resize();
        chart.setOption(option, true);
    },

    renderMockLineChart(targetName, startDate, endDate, chartData) {
        const dom = document.getElementById('chart_line_container');
        if (!dom) return;

        if (!this.state.lineChart) {
            this.state.lineChart = echarts.init(dom);
        }
        this.state.lineChart.resize();

        const startStr = echarts.format.formatTime('MM月dd日', startDate);
        const endStr = echarts.format.formatTime('MM月dd日', endDate);
        const chartTitle = `${targetName} ${startStr}~${endStr} 完成率对比`;

        const option = {
            title: { text: chartTitle, left: 'center', top: 0, textStyle: { fontSize: 16, fontWeight: 'bold', color: '#333' } },
            tooltip: {
                trigger: 'axis', backgroundColor: 'rgba(255, 255, 255, 0.95)', borderColor: '#EEE', borderWidth: 1, textStyle: { color: '#333' },
                formatter: function(params) {
                    let html = `<div style="font-weight:bold; margin-bottom:5px;">${params[0].axisValue}</div>`;
                    params.forEach(item => {
                        html += `
                        <div style="display:flex; justify-content:space-between; width:140px;">
                            <span style="color:${item.color}">● ${item.seriesName}</span>
                            <span style="font-weight:bold">${item.value !== undefined && item.value !== null ? item.value + '%' : '-'}</span>
                        </div>`;
                    });
                    return html;
                }
            },
            legend: { data: ['班级完成度', '当前查看目标'], right: 0, top: 30, icon: 'roundRect' },
            grid: { top: 80, left: 10, right: 20, bottom: 35, containLabel: true },
            xAxis: {
                type: 'category', data: chartData.lineCategories, 
                axisLine: { lineStyle: { color: '#EEE' } }, axisTick: { show: false }, axisLabel: { color: '#999', margin: 15 }, boundaryGap: false
            },
            yAxis: {
                type: 'value', max: 100, splitLine: { lineStyle: { type: 'dashed', color: '#F5F5F5' } }, axisLabel: { color: '#999' }
            },
            series: [
                {
                    name: '班级完成度', type: 'line', smooth: true, showSymbol: false, data: chartData.lineClassData, 
                    lineStyle: { width: 3, color: '#FF7043', type: 'dashed' }, itemStyle: { color: '#FF7043' },
                    areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(255, 112, 67, 0.1)' }, { offset: 1, color: 'rgba(255, 112, 67, 0.0)' }]) },
                    z: 1 
                },
                {
                    name: '当前查看目标', type: 'line', smooth: true, data: chartData.lineTargetData, 
                    lineStyle: { width: 3, color: '#2979FF' }, itemStyle: { color: '#2979FF', borderWidth: 2, borderColor: '#fff' }, symbol: 'circle', symbolSize: 8,
                    areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(41, 121, 255, 0.2)' }, { offset: 1, color: 'rgba(41, 121, 255, 0.0)' }]) },
                    markPoint: { data: [{ type: 'min', name: '最低', itemStyle: { color: '#D32F2F' } }] },
                    z: 2 
                }
            ]
        };
        if (chartData.type === 'class') {
            option.legend.data = ['班级整体'];
            option.series.pop(); 
        }
        this.state.lineChart.setOption(option, true); 
    }

}