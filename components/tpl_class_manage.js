window.AppTemplates.classManage = `
    <div class="main-top-bar">
        <h2 class="clsmag_page_title">
            <span>🏫</span> 班级管理
        </h2>
    </div>

    <div class="clsmag_wrapper">
        
        <!-- 左列：新增班级 -->
        <div class="clsmag_create_panel">
            <div class="clsmag_panel_header">
                <div class="clsmag_panel_title">
                    <span>新增班级</span>
                </div>
            </div>

            <div class="clsmag_form_group">
                <label class="clsmag_label">班级名称</label>
                <input type="text" class="clsmag_input" id="clsmagNewClassName" placeholder="班级名称7个字内" maxlength="7">
            </div>

            <div class="clsmag_form_group clsmag_form_group_fill">
                <label class="clsmag_label">学生姓名</label>
                <textarea class="clsmag_textarea" id="clsmagNewStudentNames" placeholder="一行一个学生姓名&#10;例如：&#10;张三&#10;李四&#10;王五"></textarea>
            </div>

            <button class="clsmag_btn_create" id="clsmagAddClassBtn">创建班级</button>
        </div>

        <!-- 中列：班级列表 -->
        <div class="clsmag_class_panel">
            <div class="clsmag_panel_header">
                <div class="clsmag_panel_title">
                    <span>班级列表</span>
                </div>
            </div>

            <div class="common_class_list" id="clsmagClassListContainer">
                <div class="common_class_item active"> 三年级（1）班
                </div>

                <div class="common_class_item">三年级（2）班
                </div>

                <div class="common_class_item">四年级（1）班
                </div>

                <div class="common_class_item">四年级（2）班
                </div>

                <div class="common_class_item">五年级（1）班
                </div>
            </div>
        </div>

        <!-- 右列：学生列表 -->
        <div class="clsmag_student_panel">
            <div class="clsmag_student_header">
                <div class="clsmag_panel_title">
                    <span><span class="clsmag_current_class" id="clsTitle">三年级（1）班</span>·(<span id="clsTotal"> 46人</span>)</span>
                </div>

                <button class="clsmag_btn_add_student" id="clsmagAddStudentBtn">新增学生</button>
            </div>

            <div class="clsmag_student_container" id="clsmagStudentContainer">
                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">艾思怡</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">蔡诗琳</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">蔡梓琳</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">陈金瑶</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">陈俊杰</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">陈宇轩</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">陈韵仪</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">陈芷媛</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">邓志森</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <div class="clsmag_student_chip">
                    <span class="clsmag_student_name">杜烨进</span>
                    <button class="clsmag_student_delete">×</button>
                </div>

                <!-- 编辑态示例 -->
                <div class="clsmag_student_chip clsmag_student_chip_editing">
                    <input class="clsmag_student_input" type="text" value="范思妤">
                    <button class="clsmag_student_delete">×</button>
                </div>
            </div>
        </div>

    </div>
`;
